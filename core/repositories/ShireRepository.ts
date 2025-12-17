import Repository from "./Repository";
import { Shire } from "../types/geography";

export default class ShireRepository extends Repository<Shire> {
    public findOneByKey(key: string): Shire {
        return this.findOneRequired({ key: { $eq: key } });
    }
}
