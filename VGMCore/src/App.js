//import Game from './Game.js';
const result = require('dotenv').config();
const FlappyBirdGame = require('./FlappyBirdGame.js');
const DataManagerWS = require('./DataManagerWS.js');
const DataManagerDB = require('./DataManagerDB.js');
class App {
    constructor() {
        this.appName = "GameMakerVoice";
        this.version = "1.0.0";
        const aws_remote_config = { region: process.env.AWS_region || process.env.AWS_REGION || 'us-east-1' };
        // Only use explicit keys when provided (local dev). In Lambda, leave them
        // unset so the SDK uses the function's execution role instead.
        if (process.env.AWS_accessKeyId && process.env.AWS_secretAccessKey) {
            aws_remote_config.accessKeyId = process.env.AWS_accessKeyId;
            aws_remote_config.secretAccessKey = process.env.AWS_secretAccessKey;
        }
        const config = {
            aws_table_name: 'VGM',
            aws_remote_config
        };
        this.dataManagerDB = new DataManagerDB(config);
        this.dataManagerWS = new DataManagerWS();
        this.game = new FlappyBirdGame();
    }
    async loadDB(userId) {
        let data = await this.dataManagerDB.loadOrCreate(userId);
        return data;
    }
    async  saveDB(userId, data) {
        let accessCode = await this.dataManagerDB.save(userId, data);
        await  this.dataManagerWS.sendUpdateNotification(accessCode,data);
        return accessCode;
    }
}
//export{App as default }
// Node.js
if (typeof module !== 'undefined' && typeof exports === 'object') { module.exports = App; }
