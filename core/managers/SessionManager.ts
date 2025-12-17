import Clock from "../models/Clock";
import Character from "../models/Character";
import Weather from "../models/Weather";
import { Meta, SessionData, CharacterData } from "../types/session";
// import FileManager from "./FileManager";

interface SaveFileInfo {
    charcterName: string;
    createdAt: Date;
}

export default class SessionManager {
    public readonly fileName: string;
    public character: Character;
    public clock: Clock;
    public weather: Weather;
    public meta: Meta;

    constructor(fileName: string, data: SessionData) {
        this.fileName = fileName;
        this.meta = data.meta;
        this.character = new Character(data.character);
        this.clock = new Clock(data.timestamp);
        this.weather = new Weather(data.weather);
    }

    public export(): SessionData {
        return {
            meta: this.meta,
            character: this.character.export(),
            timestamp: this.clock.serialize(),
            weather: this.weather.export(),
        };
    }

    public static create(characterName: string): SessionManager {
        // const fileManager = new FileManager();
        const data: SessionData = {
            meta: {
                version: 1,
                createdAt: new Date(),
            },
            timestamp: "561-1-1-10-0",
            character: {
                name: characterName,
                location: "BILBROOK_VILLAGE_GREEN",
                coordinates: [0, 0],
                coin: 1000,
                inventory: [],
            },
            weather: [],
        };

        return new SessionManager(this.generateFileName(), data);
    }

    public static generateFileName(): string {
        return String(Date.now()) + ".json";
    }

    public async save() {
        // const fileManager = new FileManager();
        // await fileManager.saveFile(this.fileName, JSON.stringify(this.export()));
    }

    // public static async getSaveFileInfo(fileName: string): Promise<SaveFileInfo> {
    //     const fileManager = new FileManager();
    //     const content = await fileManager.loadFile(fileName);
    //     const character = JSON.parse(content).character as CharacterData;
    //     const meta = JSON.parse(content).meta as Meta;
    //     return {
    //         charcterName: character.name,
    //         createdAt: meta.createdAt,
    //     };
    // }

    // public static async loadFromFile(fileName: string): Promise<SessionManager> {
    //     const fileManager = new FileManager();
    //     const content = await fileManager.loadFile(fileName);
    //     const parsed = JSON.parse(content) as SessionData;
    //     return new SessionManager(fileName, parsed);
    // }
}
