package main

import (
	"embed"
	"runtime"

	"log"
	"time"

	"github.com/gtumedei/wails-solid-starter/backend/services"
	"github.com/wailsapp/wails/v3/pkg/application"
	"github.com/wailsapp/wails/v3/pkg/events"
)

//go:embed all:frontend/dist
var assets embed.FS

func init() {
	// Custom events registered here will have strongly typed TS APIs on the frontend
	application.RegisterEvent[string]("time")
	application.RegisterEvent[[]string]("file-drop")
}

func main() {

	// Create the Wails app
	app := application.New(application.Options{
		Name:        "wails-solid-starter",
		Description: "Wails+Solid app",
		Assets: application.AssetOptions{
			Handler: application.AssetFileServerFS(assets),
		},
		Mac: application.MacOptions{
			ApplicationShouldTerminateAfterLastWindowClosed: true,
		},
	})

	// Create the main app window
	mainWindow := app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:          app.Config().Name,
		Width:          800,
		Height:         600,
		EnableFileDrop: true,
		Mac: application.MacWindow{
			Backdrop: application.MacBackdropTranslucent,
			TitleBar: application.MacTitleBarHiddenInset,
		},
		URL: "/",
	})
	// Emit an event when files are dropped on the main window
	mainWindow.OnWindowEvent(events.Common.WindowFilesDropped, func(event *application.WindowEvent) {
		files := event.Context().DroppedFiles()
		app.Event.Emit("file-drop", files)
	})

	// Create the secondary window (hidden by default)
	secondaryWindow := app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:  "Secondary - " + app.Config().Name,
		Width:  600,
		Height: 500,
		Mac: application.MacWindow{
			Backdrop: application.MacBackdropTranslucent,
			TitleBar: application.MacTitleBarHiddenInset,
		},
		URL:    "/#/secondary", // Because the frontend uses hash-based routing
		Hidden: true,
	})
	// Disable closing the window, hiding it instead
	secondaryWindow.RegisterHook(events.Common.WindowClosing, func(event *application.WindowEvent) {
		event.Cancel()
		secondaryWindow.Hide()
	})

	// Create and register all the services
	appService := services.NewAppService(app, mainWindow, secondaryWindow)
	app.RegisterService(application.NewService(appService))
	app.RegisterService(application.NewService(services.NewFileStoreService(app)))
	app.RegisterService(application.NewService(services.NewCommandService(app)))

	// Create the app menu
	menu := app.NewMenu()
	if runtime.GOOS == "darwin" {
		menu.AddRole(application.AppMenu)
		appMenu := menu.FindByRole(application.AppMenu).GetSubmenu()
		appMenu.Add("Secondary Window").OnClick(func(ctx *application.Context) {
			appService.ShowSecondaryWindow()
		})
	}
	menu.AddRole(application.FileMenu)
	menu.AddRole(application.EditMenu)
	menu.AddRole(application.ViewMenu)
	menu.AddRole(application.WindowMenu)
	menu.AddRole(application.HelpMenu)
	app.Menu.Set(menu)

	// Create a goroutine that emits an event containing the current time every second, so the frontend can listen to it
	go func() {
		for {
			now := time.Now().Format(time.RFC1123)
			app.Event.Emit("time", now)
			time.Sleep(time.Second)
		}
	}()

	// Run the application. This blocks until the application has been exited.
	err := app.Run()

	// If an error occurred while running the application, log it and exit.
	if err != nil {
		log.Fatal(err)
	}
}
