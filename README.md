# Magnus Gaunt’s Engineering Portfolio

My portfolio showcases robotics and mechanical design projects, including competition robots and a custom swerve drive. It includes interactive 3D CAD models, project write-ups, videos, and my resume.

[View the live portfolio](https://magnusgaunt.github.io/Magnus-Gaunt-Portfolio/)

## Run locally on Windows

Install Node.js 22.12 or later. Open the source repo in VS Code and run these commands in the PowerShell terminal:

```powershell
$env:Path = 'C:\Program Files\nodejs;' + $env:Path
npm.cmd run dev
```

For a fresh clone, run `npm.cmd ci` after setting the path and before starting the site. Open the local URL printed in the terminal.

## SpaceMouse in Firefox

Firefox needs a local bridge to read the SpaceMouse. Install Python 3 and
[download the bridge script](https://portfolio.magnus.engineering/space-mouse-bridge.py).
Open a terminal in the folder containing the script and run:

```powershell
py -m pip install hidapi
py space-mouse-bridge.py
```

On macOS or Linux, use `python3` in place of `py`. Leave the terminal open,
then click **Connect SpaceMouse** below the 3D viewer in Firefox. If Firefox
asks to allow local network access, allow it for the portfolio. Press
Ctrl+C in the terminal to stop the bridge.

The bridge listens on `127.0.0.1:8765` and accepts requests from the portfolio
and the local Vite development server. Chrome and Edge can connect directly
through the browser's USB device picker.
