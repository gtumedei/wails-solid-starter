//go:build !server

// Package buildflags exposes constants that vary by build tag. The `server` tag is set by the build:server task (wails3 task build:server).
package buildflags

// Desktop reports whether the build targets the desktop app. Server-mode builds have no GUI (and no user to confirm an update), so feature code like the self-updater keys off this to disable itself.
const Desktop = true
