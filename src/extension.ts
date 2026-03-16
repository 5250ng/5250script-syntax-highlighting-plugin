import * as vscode from "vscode";
import { parseScript } from "./parser";
import { scanDocument } from "./scanner";
import { lintDocument } from "./linter";
import { ScriptCompletionProvider } from "./completion";
import { formatDocument } from "./formatter";

export function activate(context: vscode.ExtensionContext) {
  console.log("5250script syntax highlighting and linting extension activated!");
  const diagnostics = vscode.languages.createDiagnosticCollection("5250script");
  context.subscriptions.push(diagnostics);

  // Register completion provider
  const completionProvider = vscode.languages.registerCompletionItemProvider(
    { language: "5250script" },
    new ScriptCompletionProvider(),
    "$",
  );
  context.subscriptions.push(completionProvider);

  // Validate on text change
  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument(event => {
      if (event.document.languageId === "5250script") {
        validateDocument(event.document, diagnostics);
      }
    }),
  );

  // Validate on open
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(doc => {
      if (doc.languageId === "5250script") {
        validateDocument(doc, diagnostics);
      }
    }),
  );

  // Register "Format file" command (right-click context menu)
  context.subscriptions.push(
    vscode.commands.registerCommand("5250script.formatFile", async (uri?: vscode.Uri) => {
      console.log("[5250script] Format command triggered, uri:", uri?.toString());
      const fileUri = uri ?? vscode.window.activeTextEditor?.document.uri;
      if (!fileUri) {
        console.log("[5250script] No file URI found");
        return;
      }

      const doc = await vscode.workspace.openTextDocument(fileUri);
      console.log("[5250script] Document opened, languageId:", doc.languageId, "lineCount:", doc.lineCount);
      const edits = formatDocument(doc);
      console.log("[5250script] Format produced", edits.length, "edits");
      if (edits.length > 0) {
        for (const edit of edits) {
          console.log("[5250script] Edit:", JSON.stringify({ range: edit.range, newText: edit.newText.substring(0, 50) }));
        }
        const wsEdit = new vscode.WorkspaceEdit();
        for (const edit of edits) {
          wsEdit.replace(doc.uri, edit.range, edit.newText);
        }
        const success = await vscode.workspace.applyEdit(wsEdit);
        console.log("[5250script] applyEdit success:", success);
        if (success) {
          await doc.save();
          console.log("[5250script] File saved after formatting");
        }
      } else {
        console.log("[5250script] No edits needed, file already formatted");
      }

      // Run linting and show diagnostics
      validateDocument(doc, diagnostics);
      vscode.window.showInformationMessage("5250script file formatted.");
    }),
  );

  // Register formatting provider (for manual Format Document / Shift+Alt+F)
  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider(
      { language: "5250script" },
      { provideDocumentFormattingEdits: (doc) => formatDocument(doc) },
    ),
  );

  // Format on save via onDidSaveTextDocument + WorkspaceEdit
  // Using onDidSaveTextDocument instead of onWillSaveTextDocument to avoid
  // interference with editor.formatOnSave and Cursor-specific timing issues.
  let isFormattingSave = false;
  context.subscriptions.push(
    vscode.workspace.onDidSaveTextDocument(doc => {
      if (isFormattingSave || doc.languageId !== "5250script") {
        return;
      }
      const edits = formatDocument(doc);
      if (edits.length > 0) {
        const wsEdit = new vscode.WorkspaceEdit();
        for (const edit of edits) {
          wsEdit.replace(doc.uri, edit.range, edit.newText);
        }
        isFormattingSave = true;
        vscode.workspace.applyEdit(wsEdit).then(success => {
          if (success) {
            return doc.save();
          }
        }).then(() => {
          isFormattingSave = false;
        }, () => {
          isFormattingSave = false;
        });
      }
    }),
  );

  // Validate already-open documents
  for (const doc of vscode.workspace.textDocuments) {
    if (doc.languageId === "5250script") {
      validateDocument(doc, diagnostics);
    }
  }
}

function validateDocument(document: vscode.TextDocument, diagnostics: vscode.DiagnosticCollection) {
  const code = document.getText();
  const result = parseScript(code);
  const diags: vscode.Diagnostic[] = [];

  // Lex errors
  for (const err of result.lexErrors) {
    const line = (err.line ?? 1) - 1;
    const col = (err.column ?? 1) - 1;
    const pos = new vscode.Position(line, col);
    diags.push(new vscode.Diagnostic(
      new vscode.Range(pos, pos),
      err.message,
      vscode.DiagnosticSeverity.Error,
    ));
  }

  // Parse errors
  for (const err of result.parseErrors) {
    const token = err.token;
    const line = (token.startLine ?? 1) - 1;
    const col = (token.startColumn ?? 1) - 1;
    const pos = new vscode.Position(line, col);
    diags.push(new vscode.Diagnostic(
      new vscode.Range(pos, pos),
      err.message,
      vscode.DiagnosticSeverity.Error,
    ));
  }

  // Semantic linting
  const symbols = scanDocument(document);
  diags.push(...lintDocument(document, symbols));

  diagnostics.set(document.uri, diags);
}

export function deactivate() {}
