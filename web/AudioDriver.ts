import { AudioDriver as Driver } from "../core/types/audio";

interface Sources {
    [k: string]: HTMLAudioElement;
}

export default class AudioDriver implements Driver {
    sources: Sources = {};

    constructor() {
        this.sources.click = new Audio("../core/assets/audio/click.ogg");
        this.sources.click.volume = 0.2;
        this.sources.plop = new Audio("../core/assets/audio/plop.ogg");
        this.sources.plop.volume = 0.5;
        this.sources.splash = new Audio("../core/assets/audio/splash.ogg");
        this.sources.splash.volume = 0.5;
    }

    play(item: string) {
        if (item in this.sources === false) {
            return;
        }

        this.sources[item].play();
    }
}
