import { SceneData } from "../types/scene";

export default class DataProvider<Data extends SceneData> {
    private data?: Data;

    public use() {
        if (typeof this.data === "undefined") {
            throw new Error("Data not populated in DataProvider");
        }

        return this.data;
    }

    public populate(data: Data) {
        this.data = data;
    }
}
