import Scene from "./Scene";
import { Renderable } from "../types/scene";
import SessionManager from "../managers/SessionManager";
import { LocationScene } from "../scenes/Location";

export class Menu extends Scene implements Renderable {
    async render() {
        this.showSystemHeader();
        this.ui.graphics.title();
        this.ui.line(3);

        const choice = await this.ui.select({ New: MenuNew, Load: MenuLoad }, true);
        this.manager.next(new choice(this.manager));
    }
}

export class MenuNew extends Scene implements Renderable {
    title = "New character";
    async render() {
        this.showSystemHeader();
        this.showTitle();
        this.ui.writeLine("Let's start by getting to know you.");
        this.ui.writeLine("What's your name?");
        const name = await this.ui.getInputText();
        this.ui.clear();
        this.ui.writeLine(name + "? Is this correct?");
        const confirmed = await this.ui.confirm();
        if (confirmed === false) {
            return;
        }
        const newSession = SessionManager.create(name);
        await newSession.save();
        this.manager.setSession(newSession);
        this.manager.next(new MenuNewIntroduction(this.manager));
    }
}

export class MenuLoad extends Scene implements Renderable {
    title = "Load save";
    async render() {
        this.showSystemHeader();
        this.showTitle();
        this.ui.writeLine("Saving / loading is currently disabled");
        await this.ui.continue();
        this.manager.back();
        // const fileManager = new FileManager();
        // const saves = await fileManager.getSaveFiles();
        // if (saves.length === 0) {
        //     this.ui.clear();
        //     this.ui.writeLine("No save files found");
        //     await this.ui.continue();
        //     return this.manager.back();
        // }

        // const choices: { [k: string]: string } = {};
        // for (const save of saves) {
        //     const { charcterName } = await SessionManager.getSaveFileInfo(save);
        //     choices[charcterName] = save;
        // }
        // const save = await this.ui.select(choices);
        // if (save === null) {
        //     return this.manager.back();
        // }
        // const session = await SessionManager.loadFromFile(save);
        // this.ui.clear();
        // await this.ui.loading();
        // this.manager.setSession(session);
        // this.manager.next(new LocationScene(this.manager));
    }
}

export class MenuNewIntroduction extends Scene implements Renderable {
    async render() {
        this.ui.clear();
        // await this.ui.narrative([
        //     "The year is 561 AT.",
        //     "It has been five hundred and sixty-one years since the signing of the Treaty of Alignment (of the realm).",
        //     "Since the Treaty of Alignment, there has been peace among the shires.",
        //     "This has led to relative prosperity, cultural identity, and freedom of travel.",
        //     "It is these days customary, especially among the rural parishes, for people of a certain age to leave home and discover what the realm has to offer.",
        //     "Time will pass, and the seasons repeat, and the years expire.",
        //     "How you choose to spend your time is entirely up to you.",
        //     "Welcome to Farlands.",
        // ]);
        // await this.ui.continue();
        this.manager.next(new LocationScene(this.manager));
    }
}
