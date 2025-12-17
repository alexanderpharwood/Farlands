import GameManager from "../managers/GameManager";
import DataProvider from "./DataProvider";
import { Renderable, SceneData, SceneType } from "../types/scene";

export default abstract class Scene<Data extends SceneData = SceneData> implements Renderable {
    protected manager: GameManager;
    public duration = 0;
    public ready = false;
    public title: string = "Untitled Scene";
    private dataProvider = new DataProvider<Data>();
    public type: SceneType = SceneType.Scene;

    constructor(manager: GameManager) {
        this.manager = manager;
    }

    public async prepare(): Promise<void> {
        this.ready = true;
    }

    public abstract render(): Promise<void>;

    protected initialiseData(data: Data) {
        this.dataProvider.populate(data);
    }

    protected useData(): Data {
        return this.dataProvider.use();
    }

    protected setTitle(title: string) {
        this.title = title;
    }

    protected showTitle() {
        this.ui.writeLine(this.title);
    }

    public showCharacterHeader() {
        const name = this.session.character.data.name;
        const date = this.session.clock.format();
        const location = this.manager.data.locations.findOneByKey(this.manager.useSession().character.data.location);
        const weather = this.session.weather.getForLocation(location, this.session.clock);
        const temperature = this.ui.temperature(weather.temperature);
        const dayNightSymbol = this.session.clock.getDayNightSymbol();
        const weatherCondition = this.session.weather.getConditionDisplay(weather.condition);
        this.ui.setStatusBar(`${name}  ${dayNightSymbol}  ${date}  ${weatherCondition} ${temperature}`);
    }

    public showSystemHeader() {
        this.ui.setStatusBar("Farlands v0.1");
    }

    protected get ui() {
        return this.manager.ui;
    }

    protected get session() {
        return this.manager.useSession();
    }
}
