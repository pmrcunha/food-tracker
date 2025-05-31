import { AddFoodItemButton } from './add-food-item-button.js'

type Meal = "breakfast" | "lunch" | "snack" | "dinner";
type Props = {
  date: string;
  meal: Meal;
  foodItems: {
    description: string
  }[]
}

const mealToTitle: Record<Meal, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Afternoon Snack",
  dinner: "Dinner"
}

const mealToDescription: Record<Meal, string> = {
  breakfast: "The first meal of the day!",
  lunch: "Get that belly full!",
  snack: "That quick bite after work",
  dinner: "Never go to bed hungry!"
}

export function MealInputCard({ date, meal, foodItems }: Props) {
  return <div class="card">
    <header class="flex flex-row justify-between">
      <div>
        <h2>{mealToTitle[meal]}</h2>
        <p>{mealToDescription[meal]}</p>
      </div>
    </header>
    <section x-data>
      <table class="table mb-8">
        <thead>
          <tr>
            <th>Food</th>
          </tr>
        </thead>
        <tbody id={`food-items-${meal}`}>
          {foodItems?.map(item =>
            <tr>
              <td>{item.description}</td>
            </tr>)}
        </tbody>
      </table>
      <form class="form grid gap-6" hx-post={`/${date}/${meal}`} hx-target={`#food-items-${meal}`} hx-on--after-request="if(event.detail.successful) this.reset();" {...{
        '@htmx:after-request': `
if(event.detail.successful) {
$toast({
      category: 'success',
      title: 'Food item added!',
      description: 'Your food item has been saved.',
      action: {
        label: 'Dismiss',
        click: 'open = false'
      }
    })} else {
$toast({
      category: 'error',
      title: 'Something went wrong!',
      description: 'We could not save your food. Please reload and try again.',
      action: {
        label: 'Dismiss',
        click: 'open = false'
      }
})
}`}}
      >
        <div class="grid gap-2">
          <label for="food">What else did you eat?</label>
          <span class="flex flex-row justify-between gap-4"><input type="text" id="food" name="food" placeholder="Kefir with berries" /> <AddFoodItemButton type="submit" /></span>
        </div>
      </form>
    </section>
  </div>
}
