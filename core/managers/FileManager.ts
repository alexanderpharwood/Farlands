import fs from "fs/promises";
import path from "path";

export default class FileManager {
    private readonly dataLocation: string;
    private readonly savesLocation: string;

    constructor() {
        if (typeof process.env.HOME !== "string") {
            throw new Error("No value set for process.env.HOME");
        }

        this.dataLocation = path.resolve(process.env.HOME, "Library/Application Support/Farlands");
        this.savesLocation = path.resolve(this.dataLocation, "saves");
    }

    public async configure() {
        try {
            await fs.stat(this.dataLocation);
        } catch (e) {
            await fs.mkdir(this.dataLocation);
        }

        try {
            await fs.stat(this.savesLocation);
        } catch (e) {
            await fs.mkdir(this.savesLocation);
        }
    }

    async getSaveFiles() {
        const contents = await fs.readdir(this.savesLocation);
        return contents;
    }

    async loadFile(fileLocation: string): Promise<string> {
        const content = await fs.readFile(this.resolveFileLocation(fileLocation), "utf-8");
        return content;
    }

    async saveFile(fileName: string, data: string) {
        await fs.writeFile(this.resolveFileLocation(fileName), data);
    }

    public resolveFileLocation(fileName: string): string {
        return path.resolve(this.savesLocation, fileName);
    }
}
