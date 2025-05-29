import { AddFoodItemButton } from './add-food-item-button.js'

type Props = {
  meal: string;
  mealDescription: string;
  foodItems: {
    description: string
  }[]
}

export function MealInputCard({ meal, mealDescription, foodItems }: Props) {

  return <div class="card">
    <header class="flex flex-row justify-between">
      <div>
        <h2>{meal}</h2>
        <p>{mealDescription}</p>
      </div>
    </header>
    <section>
      <table class="table mb-8">
        <thead>
          <tr>
            <th>Food</th>
          </tr>
        </thead>
        <tbody>
          {foodItems?.map(item =>
            <tr>
              <td>{item.description}</td>
            </tr>)}
        </tbody>
      </table>
      <form class="form grid gap-6">
        <div class="grid gap-2">
          <label for="food-item">What else did you eat?</label>
          <span class="flex flex-row justify-between gap-4"><input type="text" id="food-item" placeholder="Kefir with berries" /> <AddFoodItemButton /></span>
        </div>
      </form>
    </section>
  </div>
}
