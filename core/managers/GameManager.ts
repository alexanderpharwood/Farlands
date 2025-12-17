import UIManager from "./UIManager";
import { Renderable, SceneType } from "../types/scene";
import { DisplayDriver } from "../types/display";
import { AudioDriver } from "../types/audio";
import { Menu } from "../scenes/Menu";
import { Fatal } from "../scenes/Fatal";
import SessionManager from "./SessionManager";
import LogManager from "./LogManager";
import DataManager from "./DataManager";
import InteractableSceneFactory from "../factories/InteractableSceneFactory";

export default class GameManager {
    private readonly root: Renderable = new Menu(this);
    private stack: Renderable[] = [];
    private session: SessionManager | null = null;
    public ui: UIManager;
    public log: LogManager = new LogManager();
    public data: DataManager = new DataManager();
    public interactableSceneFactory: InteractableSceneFactory = new InteractableSceneFactory();

    constructor(displayDriver: DisplayDriver, audioDriver: AudioDriver) {
        this.ui = new UIManager(displayDriver, audioDriver);
        this.goToRoot();
    }

    public sendInput(input: string) {
        this.ui.sendInput(input);
    }

    public useSession(): SessionManager {
        if (this.session === null) {
            throw new Error("Store not yet initialised");
        }

        return this.session;
    }

    public hasSession(): boolean {
        return this.session instanceof SessionManager;
    }

    public next(component: Renderable) {
        this.stack.push(component);
    }

    public back() {
        this.stack.pop();
        if (this.stack.length === 0) {
            this.next(this.root);
        }
    }

    public backToType(type: SceneType) {
        for (const index in this.stack) {
            if (this.stack[index].type === type) {
                this.stack.splice(Number(index) + 1);
            }
        }
    }

    public replace(component: Renderable) {
        this.back();
        this.next(component);
    }

    public goToRoot() {
        this.stack = [];
        this.next(this.root);
    }

    private getActive(): Renderable {
        return this.stack[this.stack.length - 1];
    }

    public async setSession(session: SessionManager) {
        this.session = session;
    }

    public async boot() {
        while (true) {
            const active = this.getActive();
            const duration = active.duration;
            try {
                if (typeof active.prepare === "function") {
                    await active.prepare();
                }
                this.ui.clear();
                await active.render();
                if (this.hasSession()) {
                    this.useSession().save();
                    if (duration > 0) {
                        this.useSession().clock.addMinutes(duration);
                    }
                }
            } catch (exception) {
                console.log(exception);
                await this.ui.confirm();
                this.log.error(String(exception));
                this.replace(new Fatal(this));
            }
        }
    }
}
