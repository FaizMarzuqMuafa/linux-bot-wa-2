import { fileURLToPath as urlFileURLToPath } from 'node:url';
import { dirname as pathDirname } from 'node:path';
import * as settingsModule from "../settings.js";
import * as fsModule from "fs";
import * as pathModule from "path";
import * as chalkModule from "chalk";
import * as mongooseModule from "mongoose";
import * as globalDatabaseModule from "../library/globalDatabase.js";
import durableJson from "../library/durableJson.js";
const __filename = urlFileURLToPath(import.meta.url);
const __dirname = pathDirname(__filename);

//🔰 ©xnalznotdev
// JANGAN MENGUBAH CREDIT DARI SCRIPT INI, JIKA KETAHUAN MAKA AKAN DIKENAKAN SANKSI DAN KONSEKUENSI ©xnalz

settingsModule.default;
const fs = (fsModule.default ?? fsModule);
const path = (pathModule.default ?? pathModule);
const chalk = (chalkModule.default ?? chalkModule);
const mongoose = (mongooseModule.default ?? mongooseModule);
const { migrateLegacyCwdDatabaseFile } = globalDatabaseModule.default;
const { readJsonRecover, writeJsonDurable } = durableJson;
let DataBase;

if (/mongo/.test("database.json")) {
	DataBase = class mongoDB {
		constructor(url, options = { useNewUrlParser: true, useUnifiedTopology: true }) {
			this.url = url
			this.data = {}
			this._model = {}
			this.options = options
		}

		read = async () => {
			mongoose.connect(this.url, { ...this.options })
			this.connection = mongoose.connection
			try {
				const schema = new mongoose.Schema({
					data: {
						type: Object,
						required: true,
						default: {},
					}
				})
				this._model = mongoose.model('data', schema)
			} catch {
				this._model = mongoose.model('data')
			}
			this.data = await this._model.findOne({})
			if (!this.data) {
				new this._model({ data: {} }).save()
				this.data = await this._model.findOne({})
			} else return this?.data?.data || this?.data
		}

		write = async (data) => {
			if (this.data && !this.data.data) return (new this._model({ data })).save()
			this._model.findById(this.data._id, (err, docs) => {
				if (!err) {
					if (!docs.data) docs.data = {}
					docs.data = data
					return docs.save()
				}
			})
		}
	}
} else if (/json/.test("database.json")) {
	DataBase = class dataBase {
		data = {}
		file = path.join(__dirname, '..', 'library', 'database', 'database.json');

		read = async () => {
            migrateLegacyCwdDatabaseFile('database.json')
			const result = readJsonRecover(this.file, { fallback: {}, restoreIfEmptyKey: 'users' })
			if (result.recovered) console.warn(`[DATABASE] Database dipulihkan dari backup: ${path.basename(String(result.source))}`)
			if (result.empty && !fs.existsSync(this.file)) writeJsonDurable(this.file, this.data, { backup: false })
			return result.data
		}

		write = async (data) => {
			this.data = !!data ? data : global.db
			writeJsonDurable(this.file, this.data, { refuseEmptyKey: 'users' })
			return this.file
		}
	}
}

if (!globalThis.__xeryuuDbExitFlush) {
	globalThis.__xeryuuDbExitFlush = true
	process.on('exit', () => {
		try {
			if (global.db && global.db.users && typeof global.db.users === 'object') {
				writeJsonDurable(path.join(__dirname, '..', 'library', 'database', 'database.json'), global.db, { refuseEmptyKey: 'users' })
			}
		} catch {}
	})
}

export default DataBase

