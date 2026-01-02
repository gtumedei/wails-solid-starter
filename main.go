package main

import (
	"context"
	"embed"

	"github.com/gtumedei/wails-solid-starter/backend"
	"github.com/gtumedei/wails-solid-starter/backend/bindings"
	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/menu"
	"github.com/wailsapp/wails/v2/pkg/menu/keys"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/mac"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

//go:embed all:frontend/dist
var assets embed.FS

//go:embed build/appicon.png
var icon []byte

func main() {
	appName := "wails-solid-starter"

	app, cmd, dialog, fs := backend.Bootstrap(appName, icon)

	// Create app menu
	appMenu := menu.NewMenu()
	appMenu.Append(menu.AppMenu())
	FileMenu := appMenu.AddSubmenu("File")
	FileMenu.AddText("Close Window", keys.CmdOrCtrl("w"), func(_ *menu.CallbackData) {
		runtime.Quit(app.Ctx)
	})
	appMenu.Append(menu.EditMenu())
	appMenu.Append(menu.WindowMenu())

	// Create application with options
	err := wails.Run(&options.App{
		Title:  appName,
		Width:  800,
		Height: 600,
		AssetServer: &assetserver.Options{
			Assets: assets,
		},
		Menu: appMenu,
		Mac: &mac.Options{
			Appearance:           mac.DefaultAppearance,
			TitleBar:             mac.TitleBarHiddenInset(),
			WebviewIsTransparent: true,
			WindowIsTranslucent:  true,
			About: &mac.AboutInfo{
				Title:   "wails-solid-starter",
				Message: "© 2024 gtumedei",
				Icon:    icon,
			},
			Preferences: &mac.Preferences{
				TabFocusesLinks: mac.Enabled,
			},
		},
		Bind: []interface{}{
			app,
			cmd,
			dialog,
			fs,
		},
		OnStartup: func(ctx context.Context) {
			app.Startup(ctx)
			cmd.Startup(ctx)
			dialog.Startup(ctx)
		},
		OnBeforeClose: func(ctx context.Context) bool {
			if !cmd.HasActiveCommands() {
				return false
			}
			res, _ := dialog.Message(bindings.MessageDialogOptions{
				Type:          runtime.QuestionDialog,
				Title:         appName,
				Message:       "Some commands are running. Are you sure you want to quit the app?",
				Buttons:       []string{"Yes", "No"},
				DefaultButton: "Yes",
				CancelButton:  "No",
			})
			return res == "No"
		},
	})

	if err != nil {
		println("Error:", err.Error())
	}
}
