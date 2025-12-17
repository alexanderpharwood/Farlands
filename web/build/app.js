"use strict";
var Farlands = (() => {
  // core/managers/Graphics.ts
  var Graphics = class {
    constructor(ui) {
      this.ui = ui;
    }
    title() {
      const tiles = [
        "\xB7\u2584\u2584\u2584 \u2584\u2584\u2584\xB7 \u2584\u2584\u2584  \u2584\u2584\u258C   \u2584\u2584\u2584\xB7  \u2590 \u2584 \xB7\u2584\u2584\u2584\u2584  .\u2584\u2584 \xB7",
        "\u2590\u2584\u2584\xB7\u2590\u2588 \u2580\u2588 \u2580\u2584 \u2588\xB7\u2588\u2588\u2022  \u2590\u2588 \u2580\u2588 \u2022\u2588\u258C\u2590\u2588\u2588\u2588\u25AA \u2588\u2588 \u2590\u2588 \u2580.",
        "\u2588\u2588\u25AA \u2584\u2588\u2580\u2580\u2588 \u2590\u2580\u2580\u2584 \u2588\u2588\u25AA  \u2584\u2588\u2580\u2580\u2588 \u2590\u2588\u2590\u2590\u258C\u2590\u2588\xB7 \u2590\u2588\u258C\u2584\u2580\u2580\u2580\u2588\u2584",
        "\u2588\u2588\u258C.\u2590\u2588 \u25AA\u2590\u258C\u2590\u2588\u2022\u2588\u258C\u2590\u2588\u258C\u2590\u258C\u2590\u2588 \u25AA\u2590\u258C\u2588\u2588\u2590\u2588\u258C\u2588\u2588. \u2588\u2588 \u2590\u2588\u2584\u25AA\u2590\u2588",
        "\u2580\u2580\u2580  \u2580  \u2580 .\u2580  \u2580.\u2580\u2580\u2580  \u2580  \u2580 \u2580\u2580 \u2588\u25AA\u2580\u2580\u2580\u2580\u2580\u2022  \u2580\u2580\u2580\u2580"
      ];
      for (const tile of tiles) {
        this.ui.writeLine(tile);
      }
    }
  };

  // core/managers/UIManager.ts
  var UIManager = class {
    constructor(driver, audio) {
      this.resolveKey = null;
      this.resolveLine = null;
      this.lineBuffer = "";
      this.allowedPrintableCharacters = {
        all: new Set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".split("")),
        alpha: new Set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")),
        numberic: new Set("0123456789".split(""))
      };
      this.lineBufferAllowed = this.allowedPrintableCharacters.all;
      this.driver = driver;
      this.audio = audio;
    }
    sendInput(key) {
      if (this.resolveKey !== null) {
        return this.resolveKey(key);
      }
      if (this.resolveLine !== null) {
        return this.handleLineInput(key);
      }
    }
    handleLineInput(key) {
      if (this.resolveLine === null) {
        return;
      }
      if (key === "Enter" /* Enter */) {
        const final = this.lineBuffer;
        if (final.length === 0) {
          return;
        }
        this.lineBuffer = "";
        this.driver.setInputBuffer(this.lineBuffer);
        const resolve = this.resolveLine;
        this.resolveLine = null;
        return resolve(final);
      }
      if (key === "Backspace" /* BackSpace */) {
        if (this.lineBuffer.length > 0) {
          this.lineBuffer = this.lineBuffer.slice(0, -1);
          this.driver.setInputBuffer(this.lineBuffer);
        }
        return;
      }
      if (this.lineBufferAllowed.has(key) === true) {
        this.lineBuffer += key;
        this.driver.setInputBuffer(this.lineBuffer);
      }
    }
    setPrintableCharacters(set) {
      this.lineBufferAllowed = set;
    }
    setStatusBar(value) {
      this.driver.setStatusBar(value);
    }
    async readLine() {
      this.lineBuffer = "";
      this.driver.setInputBuffer(this.lineBuffer);
      return new Promise((resolve) => {
        this.resolveLine = resolve;
      });
    }
    async onKey(waitFor) {
      return new Promise((resolve) => {
        this.resolveKey = (key) => {
          if (waitFor === void 0) {
            this.resolveKey = null;
            return resolve(key);
          }
          if (typeof waitFor === "string" && key === waitFor) {
            this.resolveKey = null;
            return resolve(key);
          }
          if (Array.isArray(waitFor) && waitFor.includes(key)) {
            this.resolveKey = null;
            return resolve(key);
          }
        };
      });
    }
    async onEnter() {
      await this.onKey("Enter" /* Enter */);
      this.audio.play("click");
    }
    write(value) {
      this.driver.write(value);
    }
    line(number = 1) {
      for (let i = 0; i < number; i++) {
        this.driver.line();
      }
    }
    writeLine(value) {
      this.driver.writeLine(value);
    }
    writeLines(lines) {
      for (const line of lines) {
        this.writeLine(line);
      }
    }
    async continue() {
      this.driver.setPrompt("Press enter");
      await this.onEnter();
      this.audio.play("click");
      this.driver.clearPrompt();
    }
    clear() {
      this.driver.clear();
    }
    async writeAnimated(value) {
      const characters = value.split("");
      for (const character of characters) {
        await this.wait(0.05);
        this.write(character);
      }
      await this.wait(1);
    }
    async writeLineAnimated(value) {
      await this.writeAnimated(value);
      this.line();
    }
    async narrative(lines) {
      for (const line of lines) {
        await this.writeLineAnimated(line);
        this.line();
        await this.wait(1);
      }
    }
    async getInputText() {
      this.setPrintableCharacters(this.allowedPrintableCharacters.all);
      this.driver.setPrompt(">");
      const response = await this.readLine();
      this.audio.play("click");
      this.driver.clearPrompt();
      return response.trim();
    }
    async getInputNumber() {
      this.setPrintableCharacters(this.allowedPrintableCharacters.numberic);
      this.driver.setPrompt(">");
      const response = await this.readLine();
      this.audio.play("click");
      this.driver.clearPrompt();
      this.setPrintableCharacters(this.allowedPrintableCharacters.all);
      return Number(response);
    }
    async confirm() {
      this.driver.setPrompt("(Y) / N");
      while (true) {
        const confirmed = await this.onKey(["y", "n", "Y", "N", "Enter" /* Enter */]);
        if (confirmed === "Enter" /* Enter */ || confirmed === "y" || confirmed === "Y") {
          this.driver.clearPrompt();
          this.audio.play("click");
          return true;
        }
        if (confirmed === "n" || confirmed === "N") {
          this.driver.clearPrompt();
          this.audio.play("click");
          return false;
        }
      }
    }
    async select(options, required) {
      const keys = Object.keys(options);
      if (keys.length === 0) {
        this.writeLine("There's nothing to show here");
        await this.continue();
        this.audio.play("click");
        return null;
      }
      const indexToKey = /* @__PURE__ */ new Map();
      keys.forEach((key, i) => {
        indexToKey.set(String(i + 1), key);
        const num = i + 1;
        this.writeLine(`${num}) ${key}`);
      });
      this.driver.setPrompt("Select an option");
      while (true) {
        const input = await this.onKey(Array.from([...indexToKey.keys(), "Backspace" /* BackSpace */]));
        if (required !== true && input === "Backspace" /* BackSpace */) {
          this.driver.clearPrompt();
          this.audio.play("click");
          return null;
        }
        const mappedKey = indexToKey.get(input);
        if (mappedKey !== void 0) {
          this.driver.clearPrompt();
          this.audio.play("click");
          return options[mappedKey];
        }
      }
    }
    wait(duration) {
      return new Promise((resolve) => {
        setTimeout(resolve, duration * 1e3);
      });
    }
    async loading(duration = 3) {
      for (let i = 0; i < duration; i++) {
        await this.wait(0.5);
        this.write(".");
        await this.wait(0.5);
      }
      this.line();
    }
    currency(amount) {
      return `C\u0305${amount.toFixed(0)}`;
    }
    weight(weight) {
      if (weight < 1) {
        return `${(weight * 1e3).toFixed(0)}g`;
      }
      return `${weight.toFixed(2)}kg`;
    }
    temperature(amount) {
      return `${amount}\xB0`;
    }
    get graphics() {
      return new Graphics(this);
    }
  };

  // core/scenes/DataProvider.ts
  var DataProvider = class {
    use() {
      if (typeof this.data === "undefined") {
        throw new Error("Data not populated in DataProvider");
      }
      return this.data;
    }
    populate(data7) {
      this.data = data7;
    }
  };

  // core/scenes/Scene.ts
  var Scene = class {
    constructor(manager2) {
      this.duration = 0;
      this.ready = false;
      this.title = "Untitled Scene";
      this.dataProvider = new DataProvider();
      this.type = "SCENE" /* Scene */;
      this.manager = manager2;
    }
    async prepare() {
      this.ready = true;
    }
    initialiseData(data7) {
      this.dataProvider.populate(data7);
    }
    useData() {
      return this.dataProvider.use();
    }
    setTitle(title) {
      this.title = title;
    }
    showTitle() {
      this.ui.writeLine(this.title);
    }
    showCharacterHeader() {
      const name = this.session.character.data.name;
      const date = this.session.clock.format();
      const location = this.manager.data.locations.findOneByKey(this.manager.useSession().character.data.location);
      const weather = this.session.weather.getForLocation(location, this.session.clock);
      const temperature = this.ui.temperature(weather.temperature);
      const dayNightSymbol = this.session.clock.getDayNightSymbol();
      const weatherCondition = this.session.weather.getConditionDisplay(weather.condition);
      this.ui.setStatusBar(`${name}  ${dayNightSymbol}  ${date}  ${weatherCondition} ${temperature}`);
    }
    showSystemHeader() {
      this.ui.setStatusBar("Farlands v0.1");
    }
    get ui() {
      return this.manager.ui;
    }
    get session() {
      return this.manager.useSession();
    }
  };

  // core/models/Clock.ts
  var Clock = class _Clock {
    constructor(value = "561-1-1-10-0") {
      this.data = {
        minute: 0,
        hour: 10,
        day: 1,
        season: 1,
        year: 561
      };
      this.data = _Clock.parse(value);
    }
    serialize() {
      return `${this.data.year}-${this.data.season}-${this.data.day}-${this.data.hour}-${this.data.minute}`;
    }
    static parse(value) {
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
        year: splitAsNumber[0]
      };
    }
    addLeadingZero(value) {
      return `${value < 10 ? "0" + value : value}`;
    }
    getReadableDayOfWeek() {
      const daysMap = {
        Monday: [1, 8, 15, 22],
        Tuesday: [2, 9, 16, 23],
        Wednesday: [3, 10, 17, 24],
        Thursday: [4, 11, 18, 25],
        Friday: [5, 12, 19, 26],
        Saturday: [6, 13, 20, 27],
        Sunday: [7, 14, 21, 28]
      };
      for (const day in daysMap) {
        if (daysMap[day].includes(this.data.day)) {
          return day;
        }
      }
      return "Unknown";
    }
    getReadableSeason() {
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
    format() {
      const date = `${this.getReadableDayOfWeek()} ${this.getReadableSeason()} ${this.data.day}, ${this.data.year} AT`;
      const time = `${this.addLeadingZero(this.data.hour)}:${this.addLeadingZero(this.data.minute)}`;
      return `${time} ${date}`;
    }
    getDayNightSymbol() {
      return this.isDaytime() ? "\u2600" : "\u263E";
    }
    isSpring() {
      return this.data.season === 1;
    }
    isSummer() {
      return this.data.season === 2;
    }
    IsAutumn() {
      return this.data.season === 3;
    }
    isWinter() {
      return this.data.season === 4;
    }
    isDaytime() {
      return this.data.hour < 19 && this.data.hour > 6;
    }
    tock() {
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
    addMinutes(duration) {
      for (let i = 0; i < duration; i++) {
        this.tock();
      }
    }
  };

  // core/models/Character.ts
  var Character = class {
    constructor(data7) {
      this.data = data7;
    }
    export() {
      return this.data;
    }
    setLocation(location) {
      this.data.location = location;
    }
    hasInventoryItem(itemKey) {
      return this.data.inventory.some(({ item }) => {
        return item === itemKey;
      });
    }
    getInventoryItemIndex(itemKey) {
      const index = this.data.inventory.findIndex(({ item }) => {
        return item === itemKey;
      });
      if (index === -1) {
        return null;
      }
      return index;
    }
    getInventoryItemKeys() {
      return this.data.inventory.map(({ item }) => item);
    }
    getInventoryItemQuantity(itemKey) {
      for (const { item, quantity } of this.data.inventory) {
        if (item === itemKey) {
          return quantity;
        }
      }
      return 0;
    }
    addInventoryItem(itemKey, quantity = 1) {
      if (quantity < 1) {
        return;
      }
      const existingIndex = this.getInventoryItemIndex(itemKey);
      if (existingIndex === null) {
        this.data.inventory.push({ item: itemKey, quantity });
        return;
      }
      this.data.inventory[existingIndex].quantity += quantity;
    }
    removeInventoryItem(itemKey, quantity = 1) {
      if (quantity < 1) {
        return;
      }
      const existingIndex = this.getInventoryItemIndex(itemKey);
      if (existingIndex === null) {
        return;
      }
      this.data.inventory[existingIndex].quantity -= quantity;
      if (this.data.inventory[existingIndex].quantity < 1) {
        this.data.inventory.splice(existingIndex, 1);
      }
    }
    subtractCoins(amount) {
      if (amount < 1) {
        return;
      }
      this.data.coin -= amount;
      if (this.data.coin < 0) {
        this.data.coin = 0;
      }
    }
    addCoins(amount) {
      if (amount < 1) {
        return;
      }
      this.data.coin += amount;
    }
    canAfford(amount) {
      return this.data.coin >= amount;
    }
  };

  // core/models/Weather.ts
  var Weather = class {
    constructor(conditions) {
      this.baseTemperature = 10;
      this.conditions = conditions;
    }
    export() {
      return this.conditions;
    }
    calculateTemperature(location, clock) {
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
      if (location.conditions.includes("URBAN" /* Urban */)) {
        base += 2;
      }
      if (location.conditions.includes("HOT" /* Hot */)) {
        base += 10;
      }
      if (location.conditions.includes("COLD" /* Cold */)) {
        base -= 10;
      }
      return base;
    }
    calculateConditions(location, clock, temperature) {
      const chances = {
        ["SUNNY" /* Sunny */]: 0,
        ["OVERCAST" /* Overcast */]: 0,
        ["RAINING" /* Raining */]: 0,
        ["SNOWING" /* Snowing */]: 0
      };
      if (temperature > 3) {
        chances["SNOWING" /* Snowing */] = -1;
      }
      if (temperature > 15) {
        chances["SUNNY" /* Sunny */] += 5;
      }
      if (clock.isSummer()) {
        chances["SUNNY" /* Sunny */] += 5;
      }
      if (location.conditions.includes("ARID" /* Arid */)) {
        chances["RAINING" /* Raining */] -= 2;
      }
      return "SUNNY" /* Sunny */;
    }
    generateForLocation(location, clock) {
      const temperature = this.calculateTemperature(location, clock);
      const conditions = {
        location: location.key,
        temperature,
        condition: this.calculateConditions(location, clock, temperature),
        day: 6
      };
      this.conditions.push(conditions);
      return conditions;
    }
    getForLocation(location, clock) {
      const forLocation = this.conditions.find((condition) => condition.location === location.key) ?? null;
      if (forLocation === null) {
        return this.generateForLocation(location, clock);
      }
      return forLocation;
    }
    getConditionDisplay(condition) {
      if (condition === "SUNNY" /* Sunny */) {
        return "Sunny";
      }
      if (condition === "RAINING" /* Raining */) {
        return "Raining";
      }
      if (condition === "OVERCAST" /* Overcast */) {
        return "Overcast";
      }
      if (condition === "SNOWING" /* Snowing */) {
        return "Snowing";
      }
      return "";
    }
  };

  // core/managers/SessionManager.ts
  var SessionManager = class _SessionManager {
    constructor(fileName, data7) {
      this.fileName = fileName;
      this.meta = data7.meta;
      this.character = new Character(data7.character);
      this.clock = new Clock(data7.timestamp);
      this.weather = new Weather(data7.weather);
    }
    export() {
      return {
        meta: this.meta,
        character: this.character.export(),
        timestamp: this.clock.serialize(),
        weather: this.weather.export()
      };
    }
    static create(characterName) {
      const data7 = {
        meta: {
          version: 1,
          createdAt: /* @__PURE__ */ new Date()
        },
        timestamp: "561-1-1-10-0",
        character: {
          name: characterName,
          location: "BILBROOK_VILLAGE_GREEN",
          coordinates: [0, 0],
          coin: 1e3,
          inventory: []
        },
        weather: []
      };
      return new _SessionManager(this.generateFileName(), data7);
    }
    static generateFileName() {
      return String(Date.now()) + ".json";
    }
    async save() {
    }
    // public static async getSaveFileInfo(fileName: string): Promise<SaveFileInfo> {
    //     const fileManager = new FileManager();
    //     const content = await fileManager.loadFile(fileName);
    //     const character = JSON.parse(content).character as CharacterData;
    //     const meta = JSON.parse(content).meta as Meta;
    //     return {
    //         charcterName: character.name,
    //         createdAt: meta.createdAt,
    //     };
    // }
    // public static async loadFromFile(fileName: string): Promise<SessionManager> {
    //     const fileManager = new FileManager();
    //     const content = await fileManager.loadFile(fileName);
    //     const parsed = JSON.parse(content) as SessionData;
    //     return new SessionManager(fileName, parsed);
    // }
  };

  // core/scenes/Interact.ts
  var Interact = class extends Scene {
    constructor(manager2, location, interctables) {
      super(manager2);
      this.location = location;
      this.interactables = interctables;
    }
    async render() {
      this.showCharacterHeader();
      this.ui.writeLine(this.location.name);
      this.ui.line();
      const options = {};
      for (const interactable of this.interactables) {
        options[interactable.name] = interactable;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      const scene = this.manager.interactableSceneFactory.getScene(choice.key);
      this.manager.next(new scene(this.manager, this.location, choice));
    }
  };

  // core/scenes/Inventory.ts
  var Inventory = class extends Scene {
    constructor() {
      super(...arguments);
      this.title = "Inventory";
    }
    async prepare() {
      const { character } = this.manager.useSession();
      const itemKeys = character.getInventoryItemKeys();
      const items = [];
      let weight = 0;
      let total = 0;
      for (const item of this.manager.data.items.findManyByKeys(itemKeys)) {
        const quantity = character.getInventoryItemQuantity(item.key);
        items.push({ item, quantity });
        weight += item.weight * quantity;
        total += quantity;
      }
      this.initialiseData({ items, weight, total, unique: items.length });
    }
    async render() {
      this.showCharacterHeader();
      this.showTitle();
      this.ui.line();
      this.ui.writeLine(`Unique items: ${this.useData().unique}`);
      this.ui.writeLine(`Total items: ${this.useData().total}`);
      this.ui.writeLine(`Total weight: ${this.ui.weight(this.useData().weight)}`);
      this.ui.writeLine(`Coin: ${this.ui.currency(this.manager.useSession().character.data.coin)}`);
      this.ui.line();
      const options = {};
      for (const item of this.useData().items) {
        options[`${item.item.name} (x${item.quantity})`] = item;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      this.manager.next(new ItemInformation(this.manager, choice));
    }
  };
  var ItemInformation = class extends Scene {
    constructor(manager2, item) {
      super(manager2);
      this.item = item.item;
      this.quantity = item.quantity;
      this.setTitle("Inventory > " + item.item.name);
    }
    async render() {
      this.showCharacterHeader();
      this.showTitle();
      this.ui.writeLine("Description: " + this.item.description);
      this.ui.writeLine("Quantity: " + this.quantity);
      this.ui.writeLine("Weight: " + this.ui.weight(this.item.weight));
      this.ui.writeLine("Value: " + this.ui.currency(this.item.value));
      await this.ui.continue();
      return this.manager.back();
    }
  };

  // core/scenes/Navigation.ts
  var Navigation = class extends Scene {
    constructor(manager2, location) {
      super(manager2);
      this.title = "Navigation";
      this.type = "NAVIGATION" /* Navigation */;
      this.location = location;
    }
    async prepare() {
      const navigation = {};
      if (this.location.navigation.north !== void 0) {
        const location = this.manager.data.locations.findOneByKey(this.location.navigation.north);
        const parish2 = this.manager.data.parishes.findOneByKey(location.parish);
        navigation.north = {
          location,
          parish: parish2
        };
      }
      if (this.location.navigation.east !== void 0) {
        const location = this.manager.data.locations.findOneByKey(this.location.navigation.east);
        const parish2 = this.manager.data.parishes.findOneByKey(location.parish);
        navigation.east = {
          location,
          parish: parish2
        };
      }
      if (this.location.navigation.south !== void 0) {
        const location = this.manager.data.locations.findOneByKey(this.location.navigation.south);
        const parish2 = this.manager.data.parishes.findOneByKey(location.parish);
        navigation.south = {
          location,
          parish: parish2
        };
      }
      if (this.location.navigation.west !== void 0) {
        const location = this.manager.data.locations.findOneByKey(this.location.navigation.west);
        const parish2 = this.manager.data.parishes.findOneByKey(location.parish);
        navigation.west = {
          location,
          parish: parish2
        };
      }
      const parish = this.manager.data.parishes.findOneByKey(this.location.parish);
      const shire = this.manager.data.shires.findOneByKey(parish.shire);
      const realm = this.manager.data.realms.findOneByKey(shire.realm);
      const parishMap = this.manager.data.parishMaps.findOneByParish(parish.key);
      this.initialiseData({ navigation, location: this.location, parish, shire, realm, parishMap });
    }
    async render() {
      this.showCharacterHeader();
      this.showTitle();
      this.ui.writeLine("Current location: " + this.location.name);
      this.ui.writeLine("Parish: " + this.useData().parish.name);
      this.ui.writeLine("Shire: " + this.useData().shire.name);
      this.ui.writeLine("Realm: " + this.useData().realm.name);
      this.ui.line();
      const choice = await this.ui.select({
        Navigate: this.navigate,
        Map: this.map
      });
      if (choice === null) {
        return this.manager.back();
      }
      await choice.bind(this)();
    }
    async navigate() {
      this.ui.clear();
      this.showCharacterHeader();
      this.ui.writeLine("Where do you want to go?");
      this.ui.line();
      const choices = {};
      const { north, east, south, west } = this.useData().navigation;
      if (north) {
        choices[`North: ${north.location.name} (${north.parish.name})`] = north.location;
      }
      if (east) {
        choices[`East: ${east.location.name} (${east.parish.name})`] = east.location;
      }
      if (south) {
        choices[`South ${south.location.name} (${south.parish.name})`] = south.location;
      }
      if (west) {
        choices[`West: ${west.location.name} (${west.parish.name})`] = west.location;
      }
      const choice = await this.ui.select(choices);
      if (choice === null) {
        return;
      }
      this.ui.clear();
      await this.ui.loading(3);
      if (this.location.parish !== choice.parish) {
        this.session.clock.addMinutes(30);
        const newParish = this.manager.data.parishes.findOneByKey(choice.parish);
        this.ui.clear();
        await this.ui.writeLineAnimated(`Entering ${newParish.name}`);
        this.ui.line();
        await this.ui.writeLineAnimated(newParish.description);
        await this.ui.continue();
      }
      this.session.character.setLocation(choice.key);
      this.manager.back();
    }
    async map() {
      this.ui.clear();
      this.showCharacterHeader();
      this.ui.writeLine("Map of " + this.useData().parish.name);
      this.ui.line();
      this.ui.writeLines(this.useData().parishMap.map);
      this.ui.line();
      await this.ui.continue();
    }
  };

  // core/scenes/Location.ts
  var LocationScene = class extends Scene {
    constructor() {
      super(...arguments);
      this.type = "LOCATION" /* Location */;
    }
    async prepare() {
      const location = this.manager.data.locations.findOneByKey(this.manager.useSession().character.data.location);
      const parish = this.manager.data.parishes.findOneByKey(location.parish);
      const shire = this.manager.data.shires.findOneByKey(parish.shire);
      const realm = this.manager.data.realms.findOneByKey(shire.realm);
      const interactables = this.manager.data.interactables.findManyByKeys(location.interactables);
      this.initialiseData({
        location,
        interactables,
        parish,
        shire,
        realm,
        weather: this.session.weather.getForLocation(location, this.session.clock)
      });
      this.setTitle(`${this.useData().location.name}, ${this.useData().parish.name}`);
    }
    async render() {
      this.showCharacterHeader();
      this.showTitle();
      this.ui.line();
      this.ui.writeLine(this.useData().location.description);
      this.ui.line();
      this.ui.writeLine("Nearby:");
      for (const interactable of this.useData().interactables) {
        this.ui.writeLine(interactable.name);
      }
      this.ui.line();
      this.ui.line();
      const choice = await this.ui.select(
        {
          Interact: new Interact(this.manager, this.useData().location, this.useData().interactables),
          Inventory: new Inventory(this.manager),
          Navigation: new Navigation(this.manager, this.useData().location)
        },
        true
      );
      this.manager.next(choice);
    }
  };

  // core/scenes/Menu.ts
  var Menu = class extends Scene {
    async render() {
      this.showSystemHeader();
      this.ui.graphics.title();
      this.ui.line(3);
      const choice = await this.ui.select({ New: MenuNew, Load: MenuLoad }, true);
      this.manager.next(new choice(this.manager));
    }
  };
  var MenuNew = class extends Scene {
    constructor() {
      super(...arguments);
      this.title = "New character";
    }
    async render() {
      this.showSystemHeader();
      this.showTitle();
      this.ui.writeLine("Let's start by getting to know you.");
      this.ui.writeLine("What's your name?");
      const name = await this.ui.getInputText();
      this.ui.clear();
      this.ui.writeLine(name + "? Is this correct?");
      const confirmed = await this.ui.confirm();
      if (confirmed === false) {
        return;
      }
      const newSession = SessionManager.create(name);
      await newSession.save();
      this.manager.setSession(newSession);
      this.manager.next(new MenuNewIntroduction(this.manager));
    }
  };
  var MenuLoad = class extends Scene {
    constructor() {
      super(...arguments);
      this.title = "Load save";
    }
    async render() {
      this.showSystemHeader();
      this.showTitle();
      this.ui.writeLine("Saving / loading is currently disabled");
      await this.ui.continue();
      this.manager.back();
    }
  };
  var MenuNewIntroduction = class extends Scene {
    async render() {
      this.ui.clear();
      this.manager.next(new LocationScene(this.manager));
    }
  };

  // core/scenes/Fatal.ts
  var Fatal = class extends Scene {
    async render() {
      this.ui.clear();
      this.ui.writeLine("Something has broken. Sorry about that.");
      await this.ui.continue();
      this.manager.goToRoot();
    }
  };

  // core/managers/LogManager.ts
  var LogManager = class {
    info(message) {
      const line = `${(/* @__PURE__ */ new Date()).toISOString()} INFO: ${message}
`;
      console.log(line);
    }
    error(message) {
      const line = `${(/* @__PURE__ */ new Date()).toISOString()} ERROR: ${message}
`;
      console.log(line);
    }
  };

  // core/data/geography/realms.ts
  var data = [
    {
      name: "The Central Realm",
      description: "The geographical, political, and sociological heart of the world. Extant since the signing of the Treaty of Alignment in 561 AT.",
      key: "THE_CENTRAL_REALM"
    }
  ];
  var realms_default = data;

  // core/data/geography/shires.ts
  var data2 = [
    {
      name: "Rondere",
      description: "A open area of gentle hills, farmland, and slow rivers flowing through small town and hamlets.",
      key: "RONDERE",
      realm: "THE_CENTRAL_REALM"
    }
  ];
  var shires_default = data2;

  // core/data/geography/parishes.ts
  var data3 = [
    {
      name: "Bilbrook",
      description: "A small village on the banks of the River Bil, surrounded by gentle hills and fertile pastures.",
      key: "BILBROOK",
      shire: "RONDERE"
    },
    {
      name: "The North Downs",
      description: "An area of green, chalky hills and wide valleys.",
      key: "THE_NORTH_DOWNS",
      shire: "RONDERE"
    },
    {
      name: "Bilbury",
      description: "A small market town on the edge of the hills and beside the River Bil, looking out over the plains.",
      key: "BILBURY",
      shire: "RONDERE"
    }
  ];
  var parishes_default = data3;

  // core/data/geography/locations.ts
  var data4 = [
    {
      key: "BILBROOK_PASTURES",
      name: "Pastures",
      description: "Rolling fields crossed by hedges and low stone walls.",
      parish: "BILBROOK",
      navigation: {
        north: "NORTH_DOWNS_VALLEY_BOTTOM",
        east: "BILBROOK_GABLES_FARM",
        south: "BILBROOK_ORCHARD"
      },
      conditions: [
        "CULTIVATED" /* Cultivated */,
        "FERTILE" /* Fertile */,
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */
      ],
      interactables: ["LONG_GRASS" /* LongGrass */, "NETTLE" /* Nettle */]
    },
    {
      key: "BILBROOK_GABLES_FARM",
      name: "Gables Farm",
      description: "A working farm with broad fields and well-tended pastures.",
      parish: "BILBROOK",
      navigation: {
        north: "BILBROOK_PASTURES",
        east: "BILBROOK_VILLAGE_GREEN",
        south: "BILBROOK_ORCHARD"
      },
      conditions: [
        "CULTIVATED" /* Cultivated */,
        "FERTILE" /* Fertile */,
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */
      ],
      interactables: [
        "COMPOST_BIN" /* CompostBin */,
        "SAWMILL" /* Sawmill */,
        "NETTLE" /* Nettle */,
        "LONG_GRASS" /* LongGrass */,
        "LOOSE_SOIL" /* LooseSoil */
      ]
    },
    {
      key: "BILBROOK_PILLOW_MOUND",
      name: "Pillow Mound",
      description: "A prominent rise covered in wildflowers and scrub, with views across the village.",
      parish: "BILBROOK",
      navigation: {
        south: "BILBROOK_EAST_COPSE"
      },
      conditions: ["RURAL" /* Rural */, "SETTLEMENT" /* Settlement */, "TEMPERATE" /* Temperate */],
      interactables: ["OAK_TREE" /* OakTree */]
    },
    {
      key: "BILBROOK_ORCHARD",
      name: "The Orchard",
      description: "Neat rows of fruit trees, heavy with apples and pears.",
      parish: "BILBROOK",
      navigation: {
        north: "BILBROOK_GABLES_FARM",
        east: "BILBROOK_VILLAGE_GREEN",
        south: "BILBROOK_WATERMEADOW"
      },
      conditions: [
        "CULTIVATED" /* Cultivated */,
        "FERTILE" /* Fertile */,
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */
      ],
      interactables: ["LONG_GRASS" /* LongGrass */, "APPLE_TREE" /* AppleTree */]
    },
    {
      key: "BILBROOK_VILLAGE_GREEN",
      name: "The Village Green",
      description: "A grassy common with a pond and benches, where villagers gather for fairs and festivals.",
      parish: "BILBROOK",
      navigation: {
        north: "BILBROOK_GABLES_FARM",
        east: "BILBROOK_EAST_COPSE",
        south: "BILBROOK_THE_LOCK",
        west: "BILBROOK_ORCHARD"
      },
      conditions: [
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */,
        "FERTILE" /* Fertile */
      ],
      interactables: ["GENERAL_STORE" /* GeneralStore */, "POND" /* Pond */]
    },
    {
      key: "BILBROOK_EAST_COPSE",
      name: "The Copse",
      description: "A dense thicket of trees and undergrowth on the outskirts of the village.",
      parish: "BILBROOK",
      navigation: {
        north: "BILBROOK_PILLOW_MOUND",
        west: "BILBROOK_VILLAGE_GREEN"
      },
      conditions: [
        "WOODLAND" /* Woodland */,
        "OVERGROWN" /* Overgrown */,
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */,
        "FERTILE" /* Fertile */
      ],
      interactables: ["OAK_TREE" /* OakTree */, "NETTLE" /* Nettle */, "SORREL" /* Sorrel */, "LEAF_LITTER" /* LeafLitter */]
    },
    {
      key: "BILBROOK_WATERMEADOW",
      name: "The Watermeadow",
      description: "Flat grassland with drainage channels and wildflowers, often flooded when the river is high.",
      parish: "BILBROOK",
      navigation: {
        north: "BILBROOK_VILLAGE_GREEN",
        east: "BILBROOK_THE_LOCK"
      },
      conditions: [
        "FERTILE" /* Fertile */,
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */,
        "HUMID" /* Humid */
      ],
      interactables: ["LONG_GRASS" /* LongGrass */, "NETTLE" /* Nettle */, "MINT" /* Mint */]
    },
    {
      key: "BILBROOK_THE_LOCK",
      name: "The Lock",
      description: "Something about a lock and jetty ofr the ferry and boats moored",
      parish: "BILBROOK",
      navigation: {
        north: "BILBROOK_VILLAGE_GREEN",
        west: "BILBROOK_WATERMEADOW"
      },
      conditions: [
        "RIVERBANK" /* Riverbank */,
        "FERTILE" /* Fertile */,
        "RURAL" /* Rural */,
        "SETTLEMENT" /* Settlement */,
        "TEMPERATE" /* Temperate */
      ],
      interactables: ["RIVERBANK" /* Riverbank */, "RIVER_BIL_FERRY" /* RiverBilFerry */]
    },
    // The North Downs
    {
      key: "NORTH_DOWNS_VALLEY_BOTTOM",
      name: "Valley Bottom",
      description: "The lowermost section of the valley leading into the hills of the downs.",
      parish: "THE_NORTH_DOWNS",
      navigation: {
        south: "BILBROOK_PASTURES"
      },
      conditions: ["FERTILE" /* Fertile */, "RURAL" /* Rural */, "TEMPERATE" /* Temperate */],
      interactables: ["OAK_TREE" /* OakTree */]
    },
    // Bilbury
    {
      key: "BILBURY_MARKET_SQUARE",
      name: "Market Square",
      description: "The central square of the town, usually busling with vendors and townspeople.",
      parish: "BILBURY",
      navigation: {
        south: "BILBURY_DOCKS"
      },
      conditions: ["URBAN" /* Urban */, "TEMPERATE" /* Temperate */],
      interactables: []
    },
    {
      key: "BILBURY_DOCKS",
      name: "The Docks",
      description: "A large water basin just off the river where boats moor and unload.",
      parish: "BILBURY",
      navigation: {
        north: "BILBURY_MARKET_SQUARE"
      },
      conditions: ["URBAN" /* Urban */, "TEMPERATE" /* Temperate */],
      interactables: ["RIVER_BIL_FERRY" /* RiverBilFerry */]
    }
  ];
  var locations_default = data4;

  // core/data/interactables/interactables.ts
  var data5 = [
    // // Flora
    // Plants
    {
      key: "LONG_GRASS" /* LongGrass */,
      name: "Long grass",
      description: "A common plant in many regions, often harvested for animal feed.",
      category: "FLORA" /* Flora */
    },
    {
      key: "NETTLE" /* Nettle */,
      name: "Nettle",
      description: "A small plant with furry leaves, often used to make tea.",
      category: "FAUNA" /* Fauna */
    },
    {
      key: "MINT" /* Mint */,
      name: "Mint",
      description: "A small herb with a fresh aroma and bright green leaves, often used in cooking.",
      category: "FAUNA" /* Fauna */
    },
    {
      key: "SORREL" /* Sorrel */,
      name: "Sorrel",
      description: "A small leaf in the shape of a clover, with a sharp, apple-like flavour, often used in cooking.",
      category: "FAUNA" /* Fauna */
    },
    {
      key: "APPLE_TREE" /* AppleTree */,
      name: "Apple tree",
      description: "A large tree bearing lovely fruit",
      category: "FAUNA" /* Fauna */
    },
    {
      key: "LEAF_LITTER" /* LeafLitter */,
      name: "Leaf litter",
      description: "Dried, dead leaves from the canopy overhead.",
      category: "FAUNA" /* Fauna */
    },
    // vegetable plots (carrots, etc)
    // mushrooms
    // Geological
    {
      key: "LOOSE_SOIL" /* LooseSoil */,
      name: "Loose soil",
      description: "The soil had come loose and would be easily dug out.",
      category: "TERRAIN" /* Terrain */
    },
    // Trees
    {
      key: "OAK_TREE" /* OakTree */,
      name: "Oak Tree",
      description: "A large and sturdy tree producing a hard and robust timber.",
      category: "FLORA" /* Flora */
    },
    //Water
    {
      key: "RIVERBANK" /* Riverbank */,
      name: "Riverbank",
      description: "Where the river meets the land.",
      category: "TERRAIN" /* Terrain */
    },
    {
      key: "POND" /* Pond */,
      name: "Pond",
      description: "A small body of still, murky water.",
      category: "TERRAIN" /* Terrain */
    },
    // Trading & Social
    {
      key: "GENERAL_STORE" /* GeneralStore */,
      name: "General store",
      description: "The place to go for basic supplies.",
      category: "BUILDING" /* Building */
    },
    // Farming
    {
      key: "COMPOST_BIN" /* CompostBin */,
      name: "Compost bin",
      description: "Fill it with organics and watch the mulch mature.",
      category: "CONTAINER" /* Container */
    },
    // Transportation
    {
      key: "RIVER_BIL_FERRY" /* RiverBilFerry */,
      name: "The River Bil Ferry",
      description: "The ferry service operating along the length of the River Bil.",
      category: "TRANSPORTATION" /* Transportation */
    },
    // Construction & Crafting
    {
      key: "SAWMILL" /* Sawmill */,
      name: "Sawmill",
      description: "Turning raw logs into useful planks.",
      category: "STRUCTURE" /* Structure */
    }
  ];
  var interactables_default = data5;

  // core/data/items/items.ts
  var plants = [
    {
      key: "BUNCH_GRASS",
      name: "Bunch of grass",
      description: "A bunch of freshly cut grass.",
      weight: 0.05,
      value: 1,
      category: "PLANT" /* Plant */
    },
    {
      key: "NETTLE_LEAF",
      name: "Nettle leaf",
      description: "The leaf from a nettle plant.",
      weight: 0.01,
      value: 2,
      category: "PLANT" /* Plant */
    },
    {
      key: "MINT_LEAF",
      name: "Mint leaf",
      description: "The leaf from a mint plant.",
      weight: 0.01,
      value: 5,
      category: "PLANT" /* Plant */
    },
    {
      key: "SORREL_LEAF",
      name: "Sorrel leaf",
      description: "The leaf from a sorrel plant.",
      weight: 0.01,
      value: 5,
      category: "PLANT" /* Plant */
    },
    {
      key: "LEAF_LITTER",
      name: "Leaf litter",
      description: "Dead, crispy, and a little moldy.",
      weight: 0.01,
      value: 1,
      category: "PLANT" /* Plant */
    }
  ];
  var fruit = [
    {
      key: "APPLE",
      name: "Apple",
      description: "Crisp, juicy, and perfectly ripe.",
      weight: 0.2,
      value: 20,
      category: "FRUIT" /* Fruit */
    }
  ];
  var timber = [
    // Timber
    {
      key: "HARDWOOD_LOG",
      name: "Hardwood log",
      description: "A dense and strong timber.",
      weight: 1,
      value: 20,
      category: "TIMBER" /* Timber */
    },
    {
      key: "HARDWOOD_PLANK",
      name: "Hardwood plank",
      description: "A thick, dense plank cut from hardwood logs.",
      weight: 0.3,
      value: 20,
      category: "TIMBER" /* Timber */
    }
  ];
  var tools = [
    // Tools
    {
      key: "KNIFE",
      name: "Knife",
      description: "A short, sharp blade, useful for cutting.",
      weight: 0.5,
      value: 50,
      category: "TOOL" /* Tool */
    },
    {
      key: "AXE",
      name: "Axe",
      description: "Heavy, sharp, and great for splitting timber.",
      weight: 5,
      value: 50,
      category: "TOOL" /* Tool */
    },
    {
      key: "SHOVEL",
      name: "Shovel",
      description: "Diggy, diggy hole!",
      weight: 3,
      value: 100,
      category: "TOOL" /* Tool */
    },
    {
      key: "FISHING_ROD",
      name: "Fishing rod",
      description: "It will do the job: hook, line, and sinker!",
      weight: 2,
      value: 200,
      category: "TOOL" /* Tool */
    }
  ];
  var fish = [
    {
      key: "TROUT",
      name: "Trout",
      description: "A shiny, speckled fish with a pinkish meat, found in clean shallow waters.",
      weight: 2,
      value: 50,
      category: "FISH" /* Fish */
    },
    {
      key: "CARP",
      name: "Carp",
      description: "A wide bottom-dweller with golden-muddy scales, found in still, murky waters",
      weight: 2,
      value: 30,
      category: "FISH" /* Fish */
    },
    {
      key: "BREAM",
      name: "Bream",
      description: "A simple, silver-bodied fish, often dried or salted for common rations.",
      weight: 1,
      value: 20,
      category: "FISH" /* Fish */
    },
    {
      key: "BASS",
      name: "Bream",
      description: "A sturdy, dark-scaled fish, yielding firm white meat and often served roasted.",
      weight: 1,
      value: 40,
      category: "FISH" /* Fish */
    },
    {
      key: "SALMON",
      name: "Salmon",
      description: "A large, acrobatic fish, renowned for its epic migration and rich, oily meat.",
      weight: 1,
      value: 100,
      category: "FISH" /* Fish */
    }
  ];
  var insects = [
    {
      key: "EARTHWORM",
      name: "Earthworm",
      description: "A long thin worm found in the soil, often used as fishing bait.",
      weight: 0.05,
      value: 2,
      category: "INSECT" /* Insect */
    }
  ];
  var vegetables = [
    {
      key: "POTATO",
      name: "Potato",
      description: "Boil 'em, mash 'em, stick 'em in a stew!",
      weight: 0.2,
      value: 15,
      category: "VEGETABLE" /* Vegetable */
    }
  ];
  var items_default = [...plants, ...fruit, ...timber, ...tools, ...fish, ...insects, ...vegetables];

  // core/data/geography/parishMaps.ts
  var data6 = [
    {
      parish: "BILBROOK",
      map: [
        "       \u2191 ",
        " The Pastures",
        "       \u2551",
        "       \u2551",
        "       \u2560\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Gables Farm \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557              Pillow Mound",
        "       \u2551                           \u2551                   \u2551",
        "       \u2551                           \u2551                   \u2551",
        "  The Orchard \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Village Green \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 East Copse",
        "       \u2551                           \u2551",
        "       \u2551                           \u2551",
        "  Watermeadow \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 The Lock",
        "                                   \u2193"
      ]
    },
    {
      parish: "THE_NORTH_DOWNS",
      map: [
        "                                  \u2191",
        " Crow's Bluff                North Pass",
        "       \u2551                          \u2551",
        "       \u2551                          \u2551",
        "   Ridgeline \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Shallow Pools \u2550\u2550\u2550\u2550\u2550\u2557",
        "       \u2551                          \u2551            \u2551",
        "       \u2551                          \u2551            \u2560\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 East Valley",
        "       \u2551                          \u2551            \u2551",
        "  The Steps \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Middle Glade \u2550\u2550\u2550\u2550\u2550\u255D",
        "                                  \u2551",
        "                                  \u2551",
        "                                  \u2551",
        "                            Valley Bottom",
        "                                  \u2193"
      ]
    },
    {
      parish: "BILBURY",
      map: [
        "                                  \u2191",
        "                              North Gate",
        "                                  \u2551",
        "                                  \u2551",
        "                            Market Square \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 Green Bottle Inn",
        "                                  \u2551",
        "                                  \u2551",
        "                              The Docks",
        "                                  \u2193"
      ]
    }
  ];
  var parishMaps_default = data6;

  // core/repositories/Repository.ts
  var Repository = class {
    constructor(data7) {
      this.data = data7;
    }
    static ensure(value) {
      if (value === null || typeof value === "undefined") {
        throw new Error(`Using null or undefined data `);
      }
      return value;
    }
    findOneByIndex(index) {
      return this.data[index] ?? null;
    }
    findOne(query) {
      for (const record of this.data) {
        const match = this.evaluateRecord(record, query);
        if (match === true) {
          return record;
        }
      }
      return null;
    }
    findOneRequired(query) {
      const record = this.findOne(query);
      if (record === null) {
        throw new Error(
          "Required record not found: " + JSON.stringify(query)
        );
      }
      return record;
    }
    find(query) {
      const matches = [];
      for (const record of this.data) {
        const match = this.evaluateRecord(record, query);
        if (match === true) {
          matches.push(record);
        }
      }
      return matches;
    }
    evaluateRecord(record, query) {
      for (const key in query) {
        const condition = query[key];
        const value = record[key];
        if (typeof condition === "undefined") continue;
        if ("$eq" in condition && condition.$eq !== value) {
          return false;
        }
        if ("$lt" in condition && condition.$lt) {
          if (typeof value === "number" || typeof value === "string" || value instanceof Date) {
            if (!(value < condition.$lt)) return false;
          } else {
            return false;
          }
        }
        if ("$gt" in condition && condition.$gt) {
          if (typeof value === "number" || typeof value === "string" || value instanceof Date) {
            if (!(value > condition.$gt)) return false;
          } else {
            return false;
          }
        }
        if ("$in" in condition) {
          if (!Array.isArray(condition.$in)) return false;
          if (Array.isArray(value)) {
            const intersection = value.some(
              (v) => condition.$in.includes(v)
            );
            if (!intersection) return false;
          } else {
            if (!condition.$in.includes(value)) return false;
          }
        }
      }
      return true;
    }
  };

  // core/repositories/LocationRepository.ts
  var LocationRepository = class extends Repository {
    findOneByKey(key) {
      return this.findOneRequired({ key: { $eq: key } });
    }
  };

  // core/repositories/ParishRepository.ts
  var ParishRepository = class extends Repository {
    findOneByKey(key) {
      return this.findOneRequired({ key: { $eq: key } });
    }
  };

  // core/repositories/ShireRepository.ts
  var ShireRepository = class extends Repository {
    findOneByKey(key) {
      return this.findOneRequired({ key: { $eq: key } });
    }
  };

  // core/repositories/RealmRepository.ts
  var RealmRepository = class extends Repository {
    findOneByKey(key) {
      return this.findOneRequired({ key: { $eq: key } });
    }
  };

  // core/repositories/InteractableRepository.ts
  var InteractableRepository = class extends Repository {
    findOneByKey(key) {
      return this.findOneRequired({ key: { $eq: key } });
    }
    findManyByKeys(keys) {
      return this.find({ key: { $in: keys } });
    }
  };

  // core/repositories/ItemRepository.ts
  var ItemRepository = class extends Repository {
    findOneByKey(key) {
      return this.findOneRequired({ key: { $eq: key } });
    }
    findManyByKeys(keys) {
      return this.find({ key: { $in: keys } });
    }
  };

  // core/repositories/ParishMapRepository.ts
  var ParishMapRepository = class extends Repository {
    findOneByParish(key) {
      return this.findOneRequired({ parish: { $eq: key } });
    }
  };

  // core/managers/DataManager.ts
  var DataManager = class {
    constructor() {
      this.realms = new RealmRepository(realms_default);
      this.shires = new ShireRepository(shires_default);
      this.parishes = new ParishRepository(parishes_default);
      this.locations = new LocationRepository(locations_default);
      this.interactables = new InteractableRepository(interactables_default);
      this.items = new ItemRepository(items_default);
      this.parishMaps = new ParishMapRepository(parishMaps_default);
    }
  };

  // core/scenes/actions/Action.ts
  var ActionScene = class extends Scene {
    constructor(manager2, location, interactable) {
      super(manager2);
      this.type = "ACTION" /* Action */;
      this.name = "Untitled action";
      this.location = location;
      this.interactable = interactable;
    }
    async prepare() {
    }
    async render() {
      this.setTitle(`${this.location.name} > ${this.interactable.name} > ${this.name}`);
      this.showCharacterHeader();
      this.showTitle();
    }
  };

  // core/scenes/actions/Inspect.ts
  var Inspect = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Inspect";
    }
    async render() {
      await this.ui.writeLineAnimated(this.interactable.description);
      await this.ui.continue();
      return this.manager.back();
    }
  };

  // core/scenes/interactables/Interactable.ts
  var InteractableScene = class extends Scene {
    constructor(manager2, location, interactable) {
      super(manager2);
      this.type = "INTERACTABLE" /* Interactable */;
      this.actions = /* @__PURE__ */ new Map();
      this.location = location;
      this.interactable = interactable;
      this.setAction("Inspect" /* Inspect */, new Inspect(this.manager, this.location, this.interactable));
    }
    async prepare() {
    }
    setAction(verb, handler) {
      this.actions.set(verb, handler);
    }
    async render() {
      this.setTitle(`${this.location.name} > ${this.interactable.name}`);
      this.showCharacterHeader();
      this.showTitle();
      this.ui.line();
      await this.listActions();
    }
    async listActions() {
      const actionScene = await this.ui.select(Object.fromEntries(this.actions));
      if (actionScene === null) {
        return this.manager.back();
      }
      this.manager.next(actionScene);
    }
    async inspect() {
      this.ui.clear();
      await this.ui.writeLineAnimated(this.interactable.description);
      await this.ui.continue();
    }
  };

  // core/scenes/actions/Fell.ts
  var Fell = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Fell";
      this.itemsMap = [{ interactable: "OAK_TREE" /* OakTree */, item: "HARDWOOD_LOG", quantity: 5 }];
    }
    async prepare() {
      const item = this.itemsMap.find(({ interactable }) => interactable === this.interactable.key) ?? null;
      if (item === null) {
        throw new Error("Invalid interactable passed to Fell action: " + this.interactable.key);
      }
      this.initialiseData({
        item: {
          item: this.manager.data.items.findOneByKey(item.item),
          quantity: item.quantity
        }
      });
    }
    async render() {
      if (this.manager.useSession().character.hasInventoryItem("AXE") === false) {
        await this.ui.writeLineAnimated("That's a tall order without an axe handy.");
        await this.ui.continue();
        return this.manager.back();
      }
      const { item } = this.useData();
      await this.ui.writeLineAnimated(`Felling ${this.interactable.name}`);
      await this.ui.loading();
      this.ui.clear();
      const quantity = 5;
      this.manager.useSession().character.addInventoryItem(item.item.key, quantity);
      await this.ui.writeLineAnimated(`Collected ${item.item.name} (x${quantity}).`);
      this.duration += 60;
      await this.ui.continue();
      return this.manager.back();
    }
  };

  // core/scenes/interactables/OakTree.ts
  var OakTree = class extends InteractableScene {
    async prepare() {
      this.setAction("Fell" /* Fell */, new Fell(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/actions/Gather.ts
  var Gather = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Gather";
    }
    async prepare() {
      const itemsConfig = [
        { interactable: "LONG_GRASS" /* LongGrass */, item: "BUNCH_GRASS", quantity: 5, cut: true },
        { interactable: "NETTLE" /* Nettle */, item: "NETTLE_LEAF", quantity: 5, cut: true },
        { interactable: "MINT" /* Mint */, item: "MINT_LEAF", quantity: 5, cut: true },
        { interactable: "SORREL" /* Sorrel */, item: "SORREL_LEAF", quantity: 10, cut: true },
        { interactable: "LEAF_LITTER" /* LeafLitter */, item: "LEAF_LITTER", quantity: 10, cut: false },
        { interactable: "APPLE_TREE" /* AppleTree */, item: "APPLE", quantity: 2, cut: false }
      ];
      const item = itemsConfig.find(({ interactable }) => interactable === this.interactable.key) ?? null;
      if (item === null) {
        throw new Error("Invalid interactable passed to Gather action: " + this.interactable.key);
      }
      this.initialiseData({
        item: {
          item: this.manager.data.items.findOneByKey(item.item),
          quantity: item.quantity,
          cut: item.cut
        }
      });
    }
    async render() {
      const { item } = this.useData();
      await this.ui.writeLineAnimated(`Gathering ${item.item.name}`);
      await this.ui.loading();
      let quantity = item.quantity;
      if (item.cut) {
        if (this.manager.useSession().character.hasInventoryItem("KNIFE")) {
          quantity += quantity;
        } else {
          this.ui.clear();
          await this.ui.writeLineAnimated("A knife would make this process quicker and more efficient.");
          this.ui.clear();
          await this.ui.loading();
        }
      }
      this.ui.clear();
      this.manager.useSession().character.addInventoryItem(item.item.key, quantity);
      await this.ui.writeLineAnimated(`Collected ${item.item.name} (x${quantity}).`);
      this.duration += 5;
      await this.ui.continue();
      this.manager.back();
    }
  };

  // core/scenes/interactables/LongGrass.ts
  var LongGrass = class extends InteractableScene {
    async prepare() {
      this.setAction("Gather" /* Gather */, new Gather(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/interactables/Nettle.ts
  var Nettle = class extends InteractableScene {
    async prepare() {
      this.setAction("Gather" /* Gather */, new Gather(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/interactables/Mint.ts
  var Mint = class extends InteractableScene {
    async prepare() {
      this.setAction("Gather" /* Gather */, new Gather(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/interactables/Sorrel.ts
  var Sorrel = class extends InteractableScene {
    async prepare() {
      this.setAction("Gather" /* Gather */, new Gather(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/interactables/LeafLitter.ts
  var LeafLitter = class extends InteractableScene {
    async prepare() {
      this.setAction("Gather" /* Gather */, new Gather(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/interactables/AppleTree.ts
  var AppleTree = class extends InteractableScene {
    async prepare() {
      this.setAction("Gather fruit" /* GatherFruit */, new Gather(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/actions/Fish.ts
  var Fish = class extends ActionScene {
    constructor(manager2, location, interactable, waterType) {
      super(manager2, location, interactable);
      this.name = "Cast rod";
      this.biteChance = 0.83;
      this.fishConfig = [
        { waterType: "POND", fish: "CARP" },
        { waterType: "RIVER_UPSTREAM", fish: "TROUT" },
        { waterType: "RIVER_UPSTREAM", fish: "SALMON" },
        { waterType: "RIVER_DOWNSTREAM", fish: "BREAM" },
        { waterType: "OCEAN", fish: "BASS" }
      ];
      this.waterType = waterType;
    }
    async render() {
      const { character } = this.manager.useSession();
      await this.ui.writeLineAnimated("Casting rod");
      this.ui.audio.play("plop");
      character.removeInventoryItem("EARTHWORM");
      this.ui.write(".");
      this.ui.line();
      await this.ui.wait(1);
      this.ui.write(".");
      this.ui.line();
      await this.ui.wait(1);
      let chances = 0;
      while (true) {
        chances++;
        const chance = Math.random();
        if (chance > this.biteChance || chances > 9) {
          this.ui.line();
          this.ui.audio.play("splash");
          this.ui.writeLine("GOT A BITE!");
          const start = Date.now();
          await this.ui.onKey();
          this.ui.line();
          if (Date.now() - start > 1e3) {
            this.ui.clear();
            await this.ui.writeLineAnimated("So close! That one just got away.");
            await this.ui.continue();
            return this.manager.back();
          }
          break;
        }
        this.ui.writeLine(".");
        await this.ui.wait(1);
      }
      this.ui.clear();
      await this.ui.writeLineAnimated("He's on the hook! Time to reel him in!");
      await this.ui.continue();
      this.ui.clear();
      const item = this.calculateFishType();
      await this.ui.writeLineAnimated(`Caught a ${item.name}!`);
      this.session.character.addInventoryItem(item.key);
      this.duration += 15;
      await this.ui.continue();
      return this.manager.back();
    }
    calculateFishType() {
      const options = this.fishConfig.filter(({ waterType }) => waterType === this.waterType);
      const item = this.manager.data.items.findOneByKey(options[0].fish);
      return item;
    }
  };

  // core/scenes/interactables/Pond.ts
  var Pond = class extends InteractableScene {
    async prepare() {
      this.setAction("Cast rod" /* CastRod */, new Fish(this.manager, this.location, this.interactable, "POND"));
    }
  };

  // core/scenes/interactables/Riverbank.ts
  var Riverbank = class extends InteractableScene {
    async prepare() {
      this.setAction("Cast rod" /* CastRod */, new Fish(this.manager, this.location, this.interactable, "RIVER_DOWNSTREAM"));
    }
  };

  // core/scenes/interactables/GeneralStore.ts
  var GeneralStore = class extends InteractableScene {
    async prepare() {
      this.setAction("Buy" /* Buy */, new Buy(this.manager, this.location, this.interactable));
      this.setAction("Sell" /* Sell */, new Sell(this.manager, this.location, this.interactable));
    }
  };
  var Buy = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Buy";
      this.duration = 10;
    }
    async prepare() {
      const items = this.manager.data.items.findManyByKeys(["KNIFE", "AXE", "SHOVEL", "FISHING_ROD"]);
      this.initialiseData({
        items
      });
    }
    async render() {
      super.render();
      this.ui.writeLine("Coin: " + this.ui.currency(this.session.character.data.coin));
      const options = {};
      for (const item of this.useData().items) {
        options[`${item.name} ${this.ui.currency(item.value)}`] = item;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      this.ui.clear();
      this.ui.writeLine("Buying: " + choice.name);
      this.ui.writeLine("Price: " + this.ui.currency(choice.value));
      this.ui.writeLine("How many?");
      const quantity = await this.ui.getInputNumber();
      if (quantity < 1) {
        return;
      }
      const total = quantity * choice.value;
      if (this.session.character.canAfford(total) === false) {
        this.ui.clear();
        await this.ui.writeLineAnimated(`You've not enough coin.`);
        await this.ui.continue();
        return;
      }
      this.ui.clear();
      this.session.character.subtractCoins(total);
      this.session.character.addInventoryItem(choice.key, quantity);
      await this.ui.writeLineAnimated(`Bought ${choice.name} (x${quantity}) for a total of ${this.ui.currency(total)}.`);
      await this.prepare();
      await this.ui.continue();
    }
  };
  var Sell = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Sell";
      this.duration = 10;
    }
    async prepare() {
      const items = [];
      for (const item of this.manager.data.items.findManyByKeys(this.session.character.getInventoryItemKeys())) {
        const quantity = this.session.character.getInventoryItemQuantity(item.key);
        items.push({ item, quantity });
      }
      this.initialiseData({
        items
      });
    }
    async render() {
      super.render();
      const options = {};
      for (const item of this.useData().items) {
        options[`${item.item.name} ${this.ui.currency(item.item.value)} (x${item.quantity})`] = item;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      this.ui.clear();
      this.ui.writeLine("Selling: " + choice.item.name);
      this.ui.writeLine("Total available: " + choice.quantity);
      this.ui.writeLine("How many would you like to sell?");
      const quantity = await this.ui.getInputNumber();
      if (quantity < 1) {
        return;
      }
      if (choice.quantity < quantity) {
        this.ui.clear();
        await this.ui.writeLineAnimated(`You've not enough items available (max ${choice.quantity}).`);
        await this.ui.continue();
        return;
      }
      this.ui.clear();
      this.session.character.removeInventoryItem(choice.item.key, quantity);
      const price = quantity * choice.item.value;
      this.session.character.addCoins(price);
      await this.ui.writeLineAnimated(`Sold ${choice.item.name} (x${quantity}) for a total of ${this.ui.currency(price)}.`);
      await this.ui.continue();
      await this.prepare();
    }
  };

  // core/scenes/actions/Deposit.ts
  var Deposit = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Deposit";
    }
    async prepare() {
      const availableItems = [];
      const items = this.manager.data.items.find({
        key: { $in: this.session.character.getInventoryItemKeys() },
        category: { $eq: "PLANT" /* Plant */ }
      });
      for (const item of items) {
        const quantity = this.session.character.getInventoryItemQuantity(item.key);
        availableItems.push({ item, quantity });
      }
      this.initialiseData({ items: availableItems });
    }
    async render() {
      this.duration += 10;
      const options = {};
      for (const item of this.useData().items) {
        options[`${item.item.name} (x${item.quantity})`] = item;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      this.ui.clear();
      this.ui.writeLine("Depositing: " + choice.item.name);
      this.ui.writeLine("Total available: " + choice.quantity);
      this.ui.writeLine("How many would you like to deposit?");
      const quantity = await this.ui.getInputNumber();
      if (quantity < 1) {
        return;
      }
      if (choice.quantity < quantity) {
        this.ui.clear();
        await this.ui.writeLineAnimated(`You've not enough items available (max ${choice.quantity})`);
        await this.ui.continue();
        return;
      }
      this.ui.clear();
      this.session.character.removeInventoryItem(choice.item.key, quantity);
      const coinReward = quantity * 2;
      this.session.character.addCoins(coinReward);
      await this.ui.writeLineAnimated(
        `Deposited ${choice.item.name} (x${quantity}). Received ${this.ui.currency(coinReward)} as a reward.`
      );
      await this.ui.continue();
      await this.prepare();
    }
  };

  // core/scenes/interactables/CompostBin.ts
  var CompostBin = class extends InteractableScene {
    async prepare() {
      this.setAction("Deposit" /* Deposit */, new Deposit(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/interactables/RiverBilFerry.ts
  var RiverBilFerry = class extends InteractableScene {
    async prepare() {
      this.setAction("Travel" /* Travel */, new Travel(this.manager, this.location, this.interactable));
    }
  };
  var Travel = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Travel";
    }
    async prepare() {
      const locationKeys = ["BILBROOK_THE_LOCK", "BILBURY_DOCKS"];
      const destinations = [];
      for (const key of locationKeys) {
        if (this.session.character.data.location === key) {
          continue;
        }
        const location = this.manager.data.locations.findOneByKey(key);
        const parish = this.manager.data.parishes.findOneByKey(location.parish);
        destinations.push({ location, parish });
      }
      this.initialiseData({ destinations });
    }
    async render() {
      super.render();
      this.ui.writeLine("Select a destination");
      this.ui.line();
      const options = {};
      for (const option of this.useData().destinations) {
        options[`${option.location.name}, ${option.parish.name}`] = option;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      this.ui.clear();
      const travelPrice = 50;
      this.ui.writeLine(`Pay ${this.ui.currency(travelPrice)} to travel?`);
      const pay = await this.ui.confirm();
      if (pay === false) {
        return this.manager.back();
      }
      if (this.session.character.canAfford(travelPrice) === false) {
        this.ui.clear();
        await this.ui.writeLineAnimated(`You've not enough coin.`);
        await this.ui.continue();
        return this.manager.back();
      }
      this.session.character.subtractCoins(travelPrice);
      this.ui.clear();
      await this.ui.loading(3);
      if (this.location.parish !== choice.parish.key) {
        this.session.clock.addMinutes(30);
        const newParish = this.manager.data.parishes.findOneByKey(choice.parish.key);
        this.ui.clear();
        await this.ui.writeLineAnimated(`Entering ${newParish.name}`);
        this.ui.line();
        await this.ui.writeLineAnimated(newParish.description);
        await this.ui.continue();
      }
      this.session.character.setLocation(choice.location.key);
      this.manager.backToType("LOCATION" /* Location */);
    }
  };

  // core/scenes/actions/Dig.ts
  var Dig = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Dig";
    }
    async prepare() {
      const worm = this.manager.data.items.findOneByKey("EARTHWORM");
      this.initialiseData({ worm });
    }
    async render() {
      if (this.manager.useSession().character.hasInventoryItem("SHOVEL") === false) {
        await this.ui.writeLineAnimated("That may be challenging without a shovel.");
        await this.ui.continue();
        return this.manager.back();
      }
      const { worm } = this.useData();
      await this.ui.writeLineAnimated(`Digging`);
      await this.ui.loading();
      this.ui.clear();
      this.manager.useSession().character.addInventoryItem(worm.key, 3);
      await this.ui.writeLineAnimated(`Collected ${worm.name} (x3).`);
      this.duration += 10;
      await this.ui.continue();
      this.manager.back();
    }
  };

  // core/scenes/interactables/LooseSoil.ts
  var LooseSoil = class extends InteractableScene {
    async prepare() {
      this.setAction("Dig" /* Dig */, new Dig(this.manager, this.location, this.interactable));
    }
  };

  // core/scenes/actions/SawLogs.ts
  var SawLogs = class extends ActionScene {
    constructor() {
      super(...arguments);
      this.name = "Saw logs";
    }
    async prepare() {
      const availableItems = [];
      const items = this.manager.data.items.find({
        key: { $in: ["HARDWOOD_LOG"] }
        // Can add more here like softwood as we add more trees
      });
      console.log(items);
      for (const item of items) {
        const quantity = this.session.character.getInventoryItemQuantity(item.key);
        console.log(quantity);
        if (quantity === 0) {
          continue;
        }
        availableItems.push({ item, quantity });
      }
      this.initialiseData({ items: availableItems });
    }
    async render() {
      this.duration += 10;
      const options = {};
      for (const item of this.useData().items) {
        options[`${item.item.name} (x${item.quantity})`] = item;
      }
      const choice = await this.ui.select(options);
      if (choice === null) {
        return this.manager.back();
      }
      this.ui.clear();
      this.ui.writeLine("Cutting: " + choice.item.name);
      this.ui.writeLine("Total available: " + choice.quantity);
      this.ui.writeLine("How many would you like to cut?");
      const quantity = await this.ui.getInputNumber();
      if (quantity < 1) {
        return;
      }
      if (choice.quantity < quantity) {
        this.ui.clear();
        await this.ui.writeLineAnimated(`You've not enough items available (max ${choice.quantity})`);
        await this.ui.continue();
        return;
      }
      this.ui.clear();
      this.session.character.removeInventoryItem(choice.item.key, quantity);
      const plankQuantity = 3 * quantity;
      this.session.character.addInventoryItem("HARDWOOD_PLANK", plankQuantity);
      await this.ui.loading();
      await this.ui.writeLineAnimated(`Cut ${choice.item.name} (x${quantity}) into ${plankQuantity} planks.`);
      await this.ui.continue();
      this.manager.back();
    }
  };

  // core/scenes/interactables/Sawmill.ts
  var Sawmill = class extends InteractableScene {
    async prepare() {
      this.setAction("Saw logs" /* SawLogs */, new SawLogs(this.manager, this.location, this.interactable));
    }
  };

  // core/factories/InteractableSceneFactory.ts
  var InteractableSceneFactory = class {
    constructor() {
      this.sceneMap = {
        ["LONG_GRASS" /* LongGrass */]: LongGrass,
        ["OAK_TREE" /* OakTree */]: OakTree,
        ["NETTLE" /* Nettle */]: Nettle,
        ["MINT" /* Mint */]: Mint,
        ["SORREL" /* Sorrel */]: Sorrel,
        ["LEAF_LITTER" /* LeafLitter */]: LeafLitter,
        ["APPLE_TREE" /* AppleTree */]: AppleTree,
        ["POND" /* Pond */]: Pond,
        ["RIVERBANK" /* Riverbank */]: Riverbank,
        ["GENERAL_STORE" /* GeneralStore */]: GeneralStore,
        ["COMPOST_BIN" /* CompostBin */]: CompostBin,
        ["RIVER_BIL_FERRY" /* RiverBilFerry */]: RiverBilFerry,
        ["LOOSE_SOIL" /* LooseSoil */]: LooseSoil,
        ["SAWMILL" /* Sawmill */]: Sawmill
      };
    }
    getScene(key) {
      const sceneClass = this.sceneMap[key];
      if (sceneClass === void 0) {
        throw new Error(`Scene not found for key: ${key}`);
      }
      return sceneClass;
    }
  };

  // core/managers/GameManager.ts
  var GameManager = class {
    constructor(displayDriver, audioDriver) {
      this.root = new Menu(this);
      this.stack = [];
      this.session = null;
      this.log = new LogManager();
      this.data = new DataManager();
      this.interactableSceneFactory = new InteractableSceneFactory();
      this.ui = new UIManager(displayDriver, audioDriver);
      this.goToRoot();
    }
    sendInput(input) {
      this.ui.sendInput(input);
    }
    useSession() {
      if (this.session === null) {
        throw new Error("Store not yet initialised");
      }
      return this.session;
    }
    hasSession() {
      return this.session instanceof SessionManager;
    }
    next(component) {
      this.stack.push(component);
    }
    back() {
      this.stack.pop();
      if (this.stack.length === 0) {
        this.next(this.root);
      }
    }
    backToType(type) {
      for (const index in this.stack) {
        if (this.stack[index].type === type) {
          this.stack.splice(Number(index) + 1);
        }
      }
    }
    replace(component) {
      this.back();
      this.next(component);
    }
    goToRoot() {
      this.stack = [];
      this.next(this.root);
    }
    getActive() {
      return this.stack[this.stack.length - 1];
    }
    async setSession(session) {
      this.session = session;
    }
    async boot() {
      while (true) {
        const active = this.getActive();
        const duration = active.duration;
        try {
          if (typeof active.prepare === "function") {
            await active.prepare();
          }
          this.ui.clear();
          await active.render();
          if (this.hasSession()) {
            this.useSession().save();
            if (duration > 0) {
              this.useSession().clock.addMinutes(duration);
            }
          }
        } catch (exception) {
          console.log(exception);
          await this.ui.confirm();
          this.log.error(String(exception));
          this.replace(new Fatal(this));
        }
      }
    }
  };

  // web/DisplayDriver.ts
  var Driver = class {
    constructor(inputHandler2) {
      this.log = [];
      this.inputHandler = inputHandler2;
      const output = document.getElementById("log");
      const prompt = document.getElementById("prompt");
      const input = document.getElementById("input");
      const statusBar = document.getElementById("header");
      if (output === null || prompt === null || input === null || statusBar === null) {
        throw new Error("Missing output (#log-area) and prompt (#prompt-char) HTML elements");
      }
      this.output = output;
      this.prompt = prompt;
      this.input = input;
      this.statusBar = statusBar;
      window.addEventListener("keydown", (event) => {
        event.preventDefault();
        if (event.ctrlKey || event.altKey || event.metaKey || event.key.length > 1 && !["Enter", "Backspace", "Escape", " "].includes(event.key)) {
          return;
        }
        this.inputHandler(event.key);
      });
    }
    scroll() {
      this.output.scrollTop = this.output.scrollHeight;
    }
    print() {
      this.output.innerHTML = "";
      for (const line of this.log) {
        const paragraph = document.createElement("p");
        paragraph.textContent = line;
        this.output.append(paragraph);
      }
      this.scroll();
    }
    setPrompt(value) {
      this.prompt.innerText = value;
    }
    clearPrompt() {
      this.prompt.innerText = "";
    }
    setInputBuffer(value) {
      this.input.innerText = value;
    }
    setStatusBar(value) {
      this.statusBar.innerText = value;
    }
    clear() {
      this.log = [];
      this.print();
    }
    line() {
      this.writeLine("");
    }
    writeLine(value) {
      this.log.push(value);
      this.print();
    }
    write(value) {
      if (this.log.length === 0) {
        this.log.push("");
      }
      this.log[this.log.length - 1] += value;
      this.print();
    }
  };

  // web/AudioDriver.ts
  var AudioDriver = class {
    constructor() {
      this.sources = {};
      this.sources.click = new Audio("../core/assets/audio/click.ogg");
      this.sources.click.volume = 0.2;
      this.sources.plop = new Audio("../core/assets/audio/plop.ogg");
      this.sources.plop.volume = 0.5;
      this.sources.splash = new Audio("../core/assets/audio/splash.ogg");
      this.sources.splash.volume = 0.5;
    }
    play(item) {
      if (item in this.sources === false) {
        return;
      }
      this.sources[item].play();
    }
  };

  // web/index.ts
  var inputHandler = (value) => manager.sendInput(value);
  var manager = new GameManager(new Driver(inputHandler), new AudioDriver());
  var index_default = manager;

  // web/entry.ts
  index_default.boot();
})();
