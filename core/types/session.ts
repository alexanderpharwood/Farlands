import { WeatherCondition } from "./geography";

export interface CharacterData {
    name: string;
    location: string;
    coordinates: [number, number];
    coin: number;
    inventory: {
        item: string;
        quantity: number;
    }[];
}

export interface Meta {
    version: number;
    createdAt: Date;
}

export interface WeatherData {
    location: string;
    condition: WeatherCondition;
    temperature: number;
    day: number;
}

export interface SessionData {
    meta: Meta;
    timestamp: string;
    character: CharacterData;
    weather: WeatherData[];
}
