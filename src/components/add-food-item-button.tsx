export function AddFoodItemButton({ type }: { type: 'submit' | 'button' }) {
  return <button
    type={type} class="btn-icon-outline rounded-full" data-tooltip="Add food item" aria-label="Add food item">
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>
  </button>
}

