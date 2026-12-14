import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

const fs = (fsModule.default ?? fsModule)
const path = (pathModule.default ?? pathModule)
const USER_FILE = path.join(__dirname, 'database', 'user.json')

const addAfkUser = (userId, time, reason, dir) => {
    const obj = { id: userId, time: time, reason: reason }
    dir.push(obj)
    fs.mkdirSync(path.dirname(USER_FILE), { recursive: true })
    fs.writeFileSync(USER_FILE, JSON.stringify(dir, null, 2))
}
const checkAfkUser = (userId, dir) => {
    let status = false
    Object.keys(dir).forEach((i) => {
        if (dir[i].id === userId) {
            status = true
        }
    })
    return status
}
const getAfkReason = (userId, dir) => {
    let position = null
    Object.keys(dir).forEach((i) => {
        if (dir[i].id === userId) {
            position = i
        }
    })
    if (position !== null) {
        return dir[position].reason
    }
}
const getAfkTime = (userId, dir) => {
    let position = null
    Object.keys(dir).forEach((i) => {
        if (dir[i].id === userId) {
            position = i
        }
    })
    if (position !== null) {
        return dir[position].time
    }
}
const getAfkId = (userId, dir) => {
    let position = null
    Object.keys(dir).forEach((i) => {
        if (dir[i].id === userId) {
            position = i
        }
    })
    if (position !== null) {
        return dir[position].id
    }
}
const getAfkPosition = (userId, dir) => {
    let position = null
    Object.keys(dir).forEach((i) => {
        if (dir[i].id === userId) {
            position = i
        }
    })
    return position
}
export default {
    addAfkUser,
    checkAfkUser,
    getAfkReason,
    getAfkTime,
    getAfkId,
    getAfkPosition
}