package internal

import (
	"context"
	"os"
	"runtime"

	"github.com/skratchdot/open-golang/open"
)

type App struct {
	ctx              context.Context
	userHomeDir      string
	userConfigDir    string
	userDownloadsDir string
	os               string
}

var app App

func LoadApp(appName string) (*App, error) {
	// Store relevant data
	home, err := os.UserHomeDir()
	if err != nil {
		return &app, err
	}
	app.userHomeDir = home
	app.userDownloadsDir = home + "/Downloads"
	configDir, _ := os.UserConfigDir()
	app.userConfigDir = configDir + "/" + appName
	app.os = runtime.GOOS

	// Create config directory
	err = os.MkdirAll(app.userConfigDir, os.ModePerm)

	return &app, err
}

func (a *App) Startup(ctx context.Context) {
	a.ctx = ctx
}

// Open any path or URL with the default OS application
func (a *App) Open(path string) error {
	return open.Run(path)
}

func (a *App) UserHomeDir() string {
	return a.userHomeDir
}

func (a *App) UserConfigDir() string {
	return a.userConfigDir
}

func (a *App) UserDownloadsDir() string {
	return a.userDownloadsDir
}

func (a *App) OS() string {
	return a.os
}
