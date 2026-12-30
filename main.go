package main

import (
	"context"
	"embed"
	"runtime"

	"log"
	"os"
	"time"

	"github.com/gtumedei/wails-solid-starter/backend/buildflags"
	"github.com/gtumedei/wails-solid-starter/backend/services"
	"github.com/wailsapp/wails/v3/pkg/application"
	"github.com/wailsapp/wails/v3/pkg/events"
	"github.com/wailsapp/wails/v3/pkg/updater"
	"github.com/wailsapp/wails/v3/pkg/updater/providers/github"
)

//go:embed all:frontend/dist
var assets embed.FS

// Version is set at build time via -ldflags "-X main.Version=..." from the release tag. "dev" marks a development build, which disables the updater
var Version = "dev"

// GitHub repository the updater fetches releases from. Override at runtime with the WAILS_UPDATER_REPO
const defaultUpdateRepo = "gtumedei/wails-solid-starter"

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

	setupUpdater(app)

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
		appMenu.Add("Check for Updates...").OnClick(func(ctx *application.Context) {
			checkForUpdates(app)
		})
	}
	menu.AddRole(application.FileMenu)
	menu.AddRole(application.EditMenu)
	menu.AddRole(application.ViewMenu)
	menu.AddRole(application.WindowMenu)
	menu.AddRole(application.HelpMenu)
	// Non-macOS platforms get the update check in the Help menu
	if runtime.GOOS != "darwin" {
		if helpMenu := menu.FindByRole(application.HelpMenu); helpMenu != nil {
			helpMenu.GetSubmenu().Add("Check for Updates…").OnClick(func(ctx *application.Context) {
				checkForUpdates(app)
			})
		}
	}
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

// Configure the built-in self-updater for release builds.
//
// Dev builds (Version == "dev") and server-mode builds are skipped. When configured, the updater polls the provider every CheckInterval, opens the framework's own update window on a found release, and mirrors state transitions to the app log.
func setupUpdater(app *application.App) {
	if Version == "dev" || !buildflags.Desktop {
		log.Println("updater: disabled (dev or server build)")
		return
	}

	repo := os.Getenv("WAILS_UPDATER_REPO")
	if repo == "" {
		repo = defaultUpdateRepo
	}

	gh, err := github.New(github.Config{
		Repository: repo,
		// SHA256SUMS is the checksum sidecar published alongside the release binaries; its digests are verified while streaming the download.
		ChecksumAsset: "SHA256SUMS",
	})
	if err != nil {
		log.Printf("updater: provider setup: %v", err)
		return
	}

	if err := app.Updater.Init(updater.Config{
		CurrentVersion: Version,
		Providers:      []updater.Provider{gh},
		CheckInterval:  6 * time.Hour,
	}); err != nil {
		log.Printf("updater: init: %v", err)
		return
	}

	logUpdaterEvents(app)
}

// Mirror updater state transitions to the application log.
// The frontend can subscribe to the same "wails:updater:*" event names for a custom update UI.
func logUpdaterEvents(app *application.App) {
	for _, name := range []string{
		updater.EventUpdateAvailable,
		updater.EventNoUpdate,
		updater.EventUpdateReady,
		updater.EventError,
	} {
		evt := name
		app.Event.On(evt, func(e *application.CustomEvent) {
			app.Logger.Info("updater", "event", evt, "data", e.Data)
		})
	}
}

// Run a manual check-and-install triggered from the menu.
// The updater state machine drives the update window; failures are logged.
func checkForUpdates(app *application.App) {
	go func() {
		if app.Updater.State() == updater.StateUnconfigured {
			log.Println("updater: disabled (dev build)")
			return
		}
		if err := app.Updater.CheckAndInstall(context.Background()); err != nil {
			log.Printf("updater: %v", err)
		}
	}()
}
