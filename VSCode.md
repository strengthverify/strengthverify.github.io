# Preview StrengthVerify in VS Code

1. Install Python 3.9 or later and Visual Studio Code. Extract the entire project if using a ZIP.
2. Open StrengthVerify.code-workspace and install the recommended Microsoft Python and Python Debugger extensions. Select your Python interpreter.
3. Press F5 to open the website on http://127.0.0.1:8080/ or run the build task **Preview StrengthVerify** to select a free port automatically.
4. Stop debugging with Shift+F5 or stop the terminal task with Ctrl+C.

From the repository root you can also run `py -3 run.py` on Windows or `python3 run.py` on macOS and Linux. Add `--port 0` if port 8080 is busy.

Python serves the existing built frontend. No pip dependencies or keys are required. The preview disables the live enquiry form and admin inbox. For changes to the React source, follow the build instructions in README.md and update the generated files before previewing.
