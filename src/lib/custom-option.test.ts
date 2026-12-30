import { describe, it, expect } from "vitest";
import { SAMPLE_PLAN } from "@/data/sample-plan";
import { MealSelection, Plan } from "@/types/diet";
import { buildCustomOption, buildMealName, parseFoodList, renameFood } from "./custom-food";
import { aggregateShoppingList } from "./shopping-list";
import { validateDietRules } from "./rules-validator";

const brief = (text: string) => parseFoodList(text).map((f) => `${f.name}|${f.amount}|${f.unit}`);

describe("parseFoodList", () => {
  it("divide più cibi scritti insieme", () => {
    const expected = ["Pollo|150|g", "Riso|80|g", "Uova|2|pezzi"];
    expect(brief("Pollo 150g, riso 80g, 2 uova")).toEqual(expected);
    expect(brief("Pollo 150g; riso 80g\n2 uova")).toEqual(expected);
    expect(brief("Pollo 150g + riso 80g + 2 uova")).toEqual(expected);
    expect(brief("Pollo 150g,riso 80g,2 uova")).toEqual(expected);
  });

  it("non spezza decimali e quantità dopo la virgola", () => {
    expect(brief("Patate 1,5 kg")).toEqual(["Patate|1.5|kg"]);
    expect(brief("Ricotta, 150 g, riso, 80g")).toEqual(["Ricotta|150|g", "Riso|80|g"]);
  });

  it("ignora separatori vuoti", () => {
    expect(brief(" , ; ")).toEqual([]);
    expect(brief("Ricotta 150g, ")).toEqual(["Ricotta|150|g"]);
  });
});

describe("buildMealName", () => {
  it("crea il nome dai cibi", () => {
    expect(buildMealName([])).toBe("");
    expect(buildMealName(["Ricotta"])).toBe("Ricotta");
    expect(buildMealName(["Petto di pollo", "Riso", "Zucchine"])).toBe("Petto di pollo, riso e zucchine");
  });
});

describe("renameFood", () => {
  const [rice] = parseFoodList("Riso 80g");

  it("aggiorna categoria e reparto insieme al nome", () => {
    expect(renameFood(rice, "Salmone")).toMatchObject({
      name: "Salmone",
      amount: 80,
      category: "PESCE",
      department: "Pescheria",
    });
  });

  it("conserva il reparto scelto a mano", () => {
    expect(renameFood({ ...rice, department: "Surgelati" }, "Salmone")).toMatchObject({
      category: "PESCE",
      department: "Surgelati",
    });
  });
});

describe("buildCustomOption", () => {
  const plan: Plan = structuredClone(SAMPLE_PLAN);
  const meal = plan.days.find((d) => d.dayOfWeek === "LUNEDI")!.meals.find((m) => m.mealType === "PRANZO")!;

  it("rifiuta un'alternativa senza cibi", () => {
    expect(buildCustomOption(meal, { foods: [] })).toBeNull();
    expect(buildCustomOption(meal, { name: "Cena", foods: [{ name: "  " }] })).toBeNull();
  });

  it("usa il nome scelto, altrimenti quello creato dai cibi", () => {
    const foods = parseFoodList("Pollo 150g, riso 80g");
    expect(buildCustomOption(meal, { name: " Poke ", foods })?.name).toBe("Poke");
    expect(buildCustomOption(meal, { name: "  ", foods })?.name).toBe("Pollo e riso");
  });

  it("mette ogni cibo nel suo reparto e lo conta nelle regole, senza pasto libero", () => {
    const option = buildCustomOption(meal, { foods: parseFoodList("Salmone 150g, riso 80g, zucchine 200g") })!;
    expect(option).toMatchObject({ mealId: meal.id, isCustom: true, isCheatMeal: false });
    expect(new Set(option.ingredients.map((i) => i.id)).size).toBe(3);
    expect(new Set(option.ingredients.map((i) => i.ingredientId)).size).toBe(3);

    // Piano con il solo pranzo del lunedì, per isolare l'effetto dell'alternativa
    const day = plan.days.find((d) => d.dayOfWeek === "LUNEDI")!;
    const onlyLunch: Plan = {
      ...plan,
      days: [{ ...day, meals: [{ ...meal, options: [...meal.options, option] }] }],
      rules: [
        { id: "r1", planId: plan.id, type: "max_per_week", targetCategory: "PESCE", max: 3, description: "Pesce" },
        { id: "r2", planId: plan.id, type: "free_meals_limit", max: 2, description: "Liberi" },
      ],
    };
    const selections: Record<string, MealSelection> = {
      LUNEDI_PRANZO: {
        dayOfWeek: "LUNEDI",
        mealType: "PRANZO",
        selectedOptionId: option.id,
        isFreeMeal: false,
        extraVegGrams: 0,
      },
    };

    const list = aggregateShoppingList(onlyLunch, selections).map((g) => [
      g.department,
      g.items.map((i) => `${i.name} ${i.displayAmount}`),
    ]);
    expect(list).toEqual([
      ["Ortofrutta", ["Zucchine 200 g"]],
      ["Pescheria", ["Salmone 150 g"]],
      ["Dispensa e Cereali", ["Riso 80 g"]],
    ]);
    expect(validateDietRules(onlyLunch, selections).map((r) => r.currentCount)).toEqual([1, 0]);
  });
});
