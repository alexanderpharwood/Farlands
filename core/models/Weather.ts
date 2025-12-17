import { WeatherCondition, Location, EnvironmentalCondition } from "../types/geography";
import { WeatherData } from "../types/session";
import Clock from "./Clock";

export default class Weather {
    private readonly conditions: WeatherData[];
    private readonly baseTemperature = 10;

    constructor(conditions: WeatherData[]) {
        this.conditions = conditions;
    }

    public export(): WeatherData[] {
        return this.conditions;
    }

    private calculateTemperature(location: Location, clock: Clock): number {
        let base = this.baseTemperature;
        if (clock.isDaytime() === false) {
            base = base / 2;
        }

        if (clock.isSummer()) {
            base += 8;
        }

        if (clock.isWinter()) {
            base -= 8;
        }

        if (location.conditions.includes(EnvironmentalCondition.Urban)) {
            base += 2;
        }

        if (location.conditions.includes(EnvironmentalCondition.Hot)) {
            base += 10;
        }

        if (location.conditions.includes(EnvironmentalCondition.Cold)) {
            base -= 10;
        }

        return base;
    }

    private calculateConditions(location: Location, clock: Clock, temperature: number): WeatherCondition {
        const chances = {
            [WeatherCondition.Sunny]: 0,
            [WeatherCondition.Overcast]: 0,
            [WeatherCondition.Raining]: 0,
            [WeatherCondition.Snowing]: 0,
        };

        if (temperature > 3) {
            chances[WeatherCondition.Snowing] = -1;
        }

        if (temperature > 15) {
            chances[WeatherCondition.Sunny] += 5;
        }

        if (clock.isSummer()) {
            chances[WeatherCondition.Sunny] += 5;
        }

        if (location.conditions.includes(EnvironmentalCondition.Arid)) {
            chances[WeatherCondition.Raining] -= 2;
        }

        // Need to implement the weighted random selection
        return WeatherCondition.Sunny;
    }

    private generateForLocation(location: Location, clock: Clock): WeatherData {
        const temperature = this.calculateTemperature(location, clock);
        const conditions: WeatherData = {
            location: location.key,
            temperature,
            condition: this.calculateConditions(location, clock, temperature),
            day: 6,
        };
        this.conditions.push(conditions);
        return conditions;
    }

    public getForLocation(location: Location, clock: Clock): WeatherData {
        const forLocation = this.conditions.find((condition) => condition.location === location.key) ?? null;
        if (forLocation === null) {
            return this.generateForLocation(location, clock);
        }

        return forLocation;
    }

    public getConditionDisplay(condition: WeatherCondition): string {
        if (condition === WeatherCondition.Sunny) {
            return "Sunny";
        }
        if (condition === WeatherCondition.Raining) {
            return "Raining";
        }
        if (condition === WeatherCondition.Overcast) {
            return "Overcast";
        }
        if (condition === WeatherCondition.Snowing) {
            return "Snowing";
        }
        return "";
    }
}
