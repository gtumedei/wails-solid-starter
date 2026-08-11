package services

import (
	"context"
	"os"
	"runtime"

	"github.com/skratchdot/open-golang/open"
	"github.com/wailsapp/wails/v3/pkg/application"
)

type AppService struct {
	app *application.App

	mainWindow      *application.WebviewWindow
	secondaryWindow *application.WebviewWindow

	userHomeDir      string
	userConfigDir    string
	userDownloadsDir string
	os               string
}

func NewAppService(
	app *application.App,
	mainWindow *application.WebviewWindow,
	secondaryWindow *application.WebviewWindow,
) *AppService {
	return &AppService{app: app, mainWindow: mainWindow, secondaryWindow: secondaryWindow}
}

func (s *AppService) ServiceStartup(ctx context.Context, options application.ServiceOptions) error {
	// Store relevant data
	home, err := os.UserHomeDir()
	if err != nil {
		return err
	}
	s.userHomeDir = home
	s.userDownloadsDir = home + "/Downloads"
	configDir, _ := os.UserConfigDir()
	s.userConfigDir = configDir + "/" + s.app.Config().Name
	s.os = runtime.GOOS

	// Create config directory
	err = os.MkdirAll(s.userConfigDir, os.ModePerm)

	return err
}

func (a *AppService) ShowSecondaryWindow() {
	if a.secondaryWindow != nil {
		a.secondaryWindow.Show()
		a.secondaryWindow.Focus()
	}
}

// Open any path or URL with the default OS application
func (a *AppService) Open(path string) error {
	return open.Run(path)
}

func (a *AppService) UserHomeDir() string {
	return a.userHomeDir
}

func (a *AppService) UserConfigDir() string {
	return a.userConfigDir
}

func (a *AppService) UserDownloadsDir() string {
	return a.userDownloadsDir
}

func (a *AppService) OS() string {
	return a.os
}
