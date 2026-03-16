![](./.github/banner.png)

<p align="center">
  A VSCode extension for syntax highlighting, autocompletion, and linting of the 5250script DSL.
  <br>
  <img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/5250ng/5250script-syntax-highlighting-plugin">
  <a href="https://twitter.com/intent/follow?screen_name=podalirius_" title="Follow"><img src="https://img.shields.io/twitter/follow/podalirius_?label=Podalirius&style=social"></a>
  <a href="https://www.youtube.com/c/Podalirius_?sub_confirmation=1" title="Subscribe"><img alt="YouTube Channel Subscribers" src="https://img.shields.io/youtube/channel/subscribers/UCF_x5O7CSfr82AfNVTKOv_A?style=social"></a>
  <br>
</p>

## Features

 - [x] Syntax highlighting for the 5250script language:
    + [x] Commands (`TYPE`, `PRESS`, `MOVE`, `EXPECT`, `EXTRACT`, `WAIT`, `SET`, `INC`, `DEC`, `ADD`, `ABORT`, `LOG`, `PAUSE`, `GLOBAL`)
    + [x] Control flow keywords (`IF`, `ELSE`, `ENDIF`, `WHILE`, `ENDWHILE`, `REPEAT`, `ENDREPEAT`, `DEF`, `ENDDEF`, `CALL`, `RETURN`, `LABEL`, `GOTO`, `ON`, `THEN`)
    + [x] AID keys (`ENTER`, `F1`-`F24`, `PAGEUP`, `PAGEDOWN`, `ATTN`, `SYSREQ`, `HELP`, `CLEAR`, `PRINT`)
    + [x] Local keys (`TAB`, `BACKTAB`, `BACKSPACE`, `DELETE`, `INSERT`, `HOME`, `END`, `ESC`, `FIELDPLUS`, `FIELDMINUS`, `FIELDEXIT`, `DUP`, `ERASEINPUT`, `ERASEFIELD`, `ERASEEOF`)
    + [x] Character keys (`KEY_A`-`KEY_Z`, `KEY_0`-`KEY_9`, `KEY_SPACE`, `KEY_PERIOD`, etc.)
    + [x] Variables (`$USERNAME`, `$CURSOR_ROW`, etc.)
    + [x] Function names (definitions, `CALL`, and bare calls)
    + [x] Strings with variable interpolation
    + [x] Comments, numbers, operators
 - [x] Context-aware autocompletion:
    + [x] Top-level commands and AID keys on empty lines
    + [x] Sub-keywords after commands (`PRESS` suggests keys, `MOVE` suggests `CURSOR`, etc.)
    + [x] Label names after `GOTO` and `ON ... GOTO`
    + [x] Function names with parameter snippets after `CALL`
    + [x] User-defined and built-in variables when typing `$`
 - [x] Semantic linting:
    + [x] Block matching (`IF`/`ENDIF`, `WHILE`/`ENDWHILE`, `REPEAT`/`ENDREPEAT`, `DEF`/`ENDDEF`)
    + [x] `ELSE` without `IF` / duplicate `ELSE` detection
    + [x] `DEF` inside another block detection
    + [x] Duplicate label and function name detection
    + [x] Undefined `GOTO` target and `CALL` target detection
    + [x] Argument count mismatch on function calls
    + [x] Unused variable warnings
    + [x] Unreachable code warnings after `ABORT` or `GOTO`
 - [x] Parse error reporting (Chevrotain-based parser)
 - [x] Auto-formatting on save (indentation and trailing whitespace removal)
 - [x] Right-click "Format file" context menu for `.5250script` files
 - [x] Support for bare function calls (`login($user, $pass)` without `CALL`)
 - [x] Optional `THEN` keyword after `IF` conditions

## Installation

You can install this extension from a `.vsix` package:

 + Build the extension:

    ```
    make all
    ```

 + Install in VSCode:

    ```
    make vscode-install
    ```

 + Install in Cursor:

    ```
    make cursor-install
    ```

## Usage

Create a file with the `.5250script` extension and start writing. The extension activates automatically and provides syntax highlighting, autocompletion, and linting.

 + **Autocompletion**: Triggered automatically when typing commands, or with `$` for variables.
 + **Linting**: Errors and warnings appear in real-time as you type.
 + **Formatting**: Right-click a `.5250script` file and select "Format file", or save the file to auto-format.

## Example

```
# Login automation script
GLOBAL EXPECT_TIMEOUT 30000
GLOBAL DELAY 100

SET $USERNAME "QSECOFR"
SET $PASSWORD "QSECOFR0"

DEF login($username, $password)
    MOVE CURSOR AT NEXT INPUTFIELD
    TYPE "$username"
    MOVE CURSOR AT NEXT INPUTFIELD
    TYPE "$password"
    PRESS ENTER
ENDDEF

EXPECT TEXT "Sign On"
login($USERNAME, $PASSWORD)

IF $CURSOR_ROW == 1 THEN
    LOG "Login successful"
ELSE
    ABORT "Login failed"
ENDIF
```

## Contributing

Pull requests are welcome. Feel free to open an issue if you want to add other features.
