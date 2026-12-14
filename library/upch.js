import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as fsModule from "fs";
import * as pathModule from "path";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

const fs = (fsModule.default ?? fsModule);
const path = (pathModule.default ?? pathModule);
const TARGET_CHANNEL_FILE = path.join(__dirname, '..', 'targetChannel.json');

let targetChannelData = { id: '120363420029967952@newsletter' };

const loadTargetChannel = () => {
    try {
        if (fs.existsSync(TARGET_CHANNEL_FILE)) {
            const file = fs.readFileSync(TARGET_CHANNEL_FILE, 'utf-8');
            targetChannelData = JSON.parse(file);
        } else {
            saveTargetChannel();
        }
    } catch (err) {
        console.error('Gagal load target channel:', err);
    }
};

const saveTargetChannel = () => {
    try {
        fs.writeFileSync(TARGET_CHANNEL_FILE, JSON.stringify(targetChannelData, null, 2));
    } catch (err) {
        console.error('Gagal save target channel:', err);
    }
};

loadTargetChannel();

export default { targetChannelData, loadTargetChannel, saveTargetChannel };