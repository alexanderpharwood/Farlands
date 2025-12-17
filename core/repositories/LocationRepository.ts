import Repository from "./Repository";
import { Location } from "../types/geography";

export default class LocationRepository extends Repository<Location> {
    public findOneByKey(key: string): Location {
        return this.findOneRequired({ key: { $eq: key } });
    }
}
