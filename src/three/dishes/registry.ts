import type { Dish3DId } from '../../types/domain';
import { buildEspressoCannoloDish } from './espressoCannolo';
import { buildPizzaMargheritaDish } from './pizzaMargherita';
import { buildTagliatelleDish } from './tagliatelle';
import { buildTiramisuDish } from './tiramisu';
import type { BuiltDishHandle, DishBuilderFn } from './types';

export const DISH_BUILDERS: Record<Dish3DId, DishBuilderFn> = {
  'tagliatelle-al-tartufo': buildTagliatelleDish,
  'pizza-margherita': buildPizzaMargheritaDish,
  'tiramisu-della-casa': buildTiramisuDish,
  'espresso-cannolo': buildEspressoCannoloDish,
};

export function buildDishById(dishId: Dish3DId): BuiltDishHandle {
  const builder = DISH_BUILDERS[dishId];
  return builder();
}
