interface Timestamp {
    minute: number;
    hour: number;
    day: number;
    season: number;
    year: number;
}

export default class Clock {
    private readonly data: Timestamp = {
        minute: 0,
        hour: 10,
        day: 1,
        season: 1,
        year: 561,
    };

    constructor(value: string = "561-1-1-10-0") {
        this.data = Clock.parse(value);
    }

    public serialize(): string {
        return `${this.data.year}-${this.data.season}-${this.data.day}-${this.data.hour}-${this.data.minute}`;
    }

    public static parse(value: string): Timestamp {
        const invalidValueError = new Error("Invalid value for TimeStamp: " + value);
        const split = value.split("-");
        if (split.length !== 5) {
            throw invalidValueError;
        }
        const splitAsNumber = split.map((item) => {
            const asNumber = Number(item);
            if (isNaN(asNumber)) {
                throw invalidValueError;
            }
            return asNumber;
        });

        return {
            minute: splitAsNumber[4],
            hour: splitAsNumber[3],
            day: splitAsNumber[2],
            season: splitAsNumber[1],
            year: splitAsNumber[0],
        };
    }

    private addLeadingZero(value: number): string {
        return `${value < 10 ? "0" + value : value}`;
    }

    private getReadableDayOfWeek(): string {
        const daysMap: { [K: string]: number[] } = {
            Monday: [1, 8, 15, 22],
            Tuesday: [2, 9, 16, 23],
            Wednesday: [3, 10, 17, 24],
            Thursday: [4, 11, 18, 25],
            Friday: [5, 12, 19, 26],
            Saturday: [6, 13, 20, 27],
            Sunday: [7, 14, 21, 28],
        };

        for (const day in daysMap) {
            if (daysMap[day].includes(this.data.day)) {
                return day;
            }
        }

        return "Unknown";
    }

    private getReadableSeason(): string {
        if (this.data.season === 1) {
            return "Spring";
        }

        if (this.data.season === 2) {
            return "Summer";
        }

        if (this.data.season === 3) {
            return "Autumn";
        }

        if (this.data.season === 4) {
            return "Winter";
        }

        return "Unknown";
    }

    public format(): string {
        const date = `${this.getReadableDayOfWeek()} ${this.getReadableSeason()} ${this.data.day}, ${this.data.year} AT`;
        const time = `${this.addLeadingZero(this.data.hour)}:${this.addLeadingZero(this.data.minute)}`;

        return `${time} ${date}`;
    }

    public getDayNightSymbol(): string {
        return this.isDaytime() ? "☀" : "☾";
    }

    public isSpring() {
        return this.data.season === 1;
    }

    public isSummer() {
        return this.data.season === 2;
    }

    public IsAutumn() {
        return this.data.season === 3;
    }

    public isWinter() {
        return this.data.season === 4;
    }

    public isDaytime(): boolean {
        return this.data.hour < 19 && this.data.hour > 6;
    }

    private tock() {
        if (this.data.minute === 59) {
            if (this.data.hour === 23) {
                if (this.data.day === 28) {
                    if (this.data.season === 4) {
                        this.data.year++;
                        this.data.season = 1;
                    } else {
                        this.data.season++;
                    }
                    this.data.day = 1;
                } else {
                    this.data.day++;
                }
                this.data.hour = 0;
            } else {
                this.data.hour++;
            }

            this.data.minute = 0;
        } else {
            this.data.minute++;
        }
    }

    public addMinutes(duration: number) {
        for (let i = 0; i < duration; i++) {
            this.tock();
        }
    }
}
