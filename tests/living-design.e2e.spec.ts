import {test,expect} from "@playwright/test";

test.use({baseURL:process.env.BASE_URL||"http://localhost:3000"});

test("appearance studio previews and shares styles on desktop",async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.goto("/");
 await page.locator("summary").filter({hasText:"Студия оформления"}).click();
 await expect(page.getByRole("group",{name:"Лаборатория живого дизайна"})).toBeVisible();
 await page.getByRole("button",{name:"Открыть 3D-предосмотр"}).click();
 await expect(page.getByRole("button",{name:"Закрыть 3D-предосмотр"})).toBeVisible();
 await page.getByRole("button",{name:"Закрыть 3D-предосмотр"}).click();
 await page.getByPlaceholder("Например: Золотой рассвет").fill("Тестовый стиль");
 await page.getByRole("button",{name:"Добавить в коллекцию"}).click();
 await page.getByRole("button",{name:"Код всей коллекции"}).click();
 await expect(page.getByPlaceholder("Вставь код друга или создай свой")).toHaveValue(/Тестовый стиль/);
});

test("mobile studio respects reduced motion",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await page.locator("summary").filter({hasText:"Студия оформления"}).click();
 await expect(page.getByRole("group",{name:"Лаборатория живого дизайна"})).toBeVisible();
 await expect(page.getByRole("button",{name:"Открыть 3D-предосмотр"})).toBeVisible();
});
