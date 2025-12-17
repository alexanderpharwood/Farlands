export default class LogManager {
    public info(message: string) {
        const line = `${new Date().toISOString()} INFO: ${message}\n`;
        console.log(line);
    }

    error(message: string) {
        const line = `${new Date().toISOString()} ERROR: ${message}\n`;
        console.log(line);
    }
}
