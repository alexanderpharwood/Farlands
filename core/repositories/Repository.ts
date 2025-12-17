type Nullable<T> = T | null;

type FieldQuery<T> =
    // Equality always allowed
    | { $eq: T }
    // Less than / greater than only make sense for numbers, dates, etc.
    | (T extends number | string | Date ? { $lt?: T; $gt?: T } : never)
    // $in always takes an array of the same type
    | { $in: T[] };

type Query<T> = {
    [K in keyof T]?: FieldQuery<T[K]>;
};

export default class Repository<Schema> {
    data: Schema[];
    constructor(data: Schema[]) {
        this.data = data;
    }

    public static ensure<E>(value: E): E {
        if (value === null || typeof value === "undefined") {
            throw new Error(`Using null or undefined data `);
        }

        return value;
    }

    public findOneByIndex(index: number): Nullable<Schema> {
        return this.data[index] ?? null;
    }

    public findOne(query: Query<Schema>): Nullable<Schema> {
        for (const record of this.data) {
            const match = this.evaluateRecord(record, query);
            if (match === true) {
                return record;
            }
            // let match = true;
            // for (const key in query) {
            //     if (query[key] !== record[key]) {
            //         match = false;
            //         break;
            //     }
            // }

            // if (match === true) {
            //     return record;
            // }
        }

        return null;
    }

    public findOneRequired(query: Query<Schema>): Schema {
        const record = this.findOne(query);
        if (record === null) {
            throw new Error(
                "Required record not found: " + JSON.stringify(query)
            );
        }

        return record;
    }

    public find(query: Query<Schema>): Schema[] {
        const matches: Schema[] = [];
        for (const record of this.data) {
            const match = this.evaluateRecord(record, query);
            if (match === true) {
                matches.push(record);
            }
        }

        return matches;
    }

    private evaluateRecord(record: Schema, query: Query<Schema>): boolean {
        for (const key in query) {
            const condition = query[key];
            const value = record[key];
            if (typeof condition === "undefined") continue;

            // $eq
            if ("$eq" in condition && condition.$eq !== value) {
                return false;
            }

            // $lt
            if ("$lt" in condition && condition.$lt) {
                if (
                    typeof value === "number" ||
                    typeof value === "string" ||
                    value instanceof Date
                ) {
                    if (!(value < condition.$lt)) return false;
                } else {
                    return false;
                }
            }

            // $gt
            if ("$gt" in condition && condition.$gt) {
                if (
                    typeof value === "number" ||
                    typeof value === "string" ||
                    value instanceof Date
                ) {
                    if (!(value > condition.$gt)) return false;
                } else {
                    return false;
                }
            }

            // $in
            if ("$in" in condition) {
                if (!Array.isArray(condition.$in)) return false;
                // Check if value is array or single
                if (Array.isArray(value)) {
                    // for array fields: at least one element must be in $in
                    const intersection = value.some((v) =>
                        condition.$in.includes(v)
                    );
                    if (!intersection) return false;
                } else {
                    if (!condition.$in.includes(value as any)) return false;
                }
            }
        }

        return true;
    }
}
