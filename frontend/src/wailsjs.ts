import * as app from "../wailsjs/go/backend/App"
import * as command from "../wailsjs/go/backend/Command"
import * as dialog from "../wailsjs/go/backend/Dialog"
import * as fileStore from "../wailsjs/go/backend/FileStore"
import * as runtime from "../wailsjs/runtime/runtime"

const wails = { app, command, dialog, fileStore, runtime }
export default wails

// Uncomment if there are any models to import from the backend
// export { backend as models } from "../wailsjs/go/models"
