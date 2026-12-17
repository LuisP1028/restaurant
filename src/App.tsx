import { useCallback, useEffect, useRef, useState } from 'react';
import { TastingFolioDrawer } from './components/folio/TastingFolioDrawer';
import { FooterSection } from './components/layout/FooterSection';
import { HeaderNav } from './components/layout/HeaderNav';
import { HeroSection } from './components/layout/HeroSection';
import { LaCartaSection } from './components/menu/LaCartaSection';
import { ReservationSection } from './components/reservation/ReservationSection';
import { TavolaStageSection } from './components/stage/TavolaStageSection';
import { DISHES_3D } from './data/dishes3d';
import { MENU_ITEM_BY_ID } from './data/menuCatalog';
import { DEFAULT_MENU_FILTER, matchesMenuFilter } from './domain/menuFilter';
import { usePrintEra } from './hooks/usePrintEra';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useReservation } from './hooks/useReservation';
import { useTastingFolio } from './hooks/useTastingFolio';
import type {
  Dish3DId,
  LightingPresetId,
  MenuCourseId,
  MenuFilterState,
  MenuFilterTag,
} from './types/domain';

export function App() {
  const reducedMotion = useReducedMotion();
  const { printEra, setPrintEra } = usePrintEra();
  const folio = useTastingFolio();
  const reservation = useReservation();

  const [activeDishId, setActiveDishId] = useState<Dish3DId>(
    'tagliatelle-al-tartufo',
  );
  const [lightingPreset, setLightingPreset] =
    useState<LightingPresetId>('daylight');
  const [turntableEnabled, setTurntableEnabled] = useState<boolean>(
    () => !reducedMotion,
  );
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [folioOpen, setFolioOpen] = useState<boolean>(false);
  const [menuFilter, setMenuFilter] =
    useState<MenuFilterState>(DEFAULT_MENU_FILTER);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(
    null,
  );

  const stageSectionRef = useRef<HTMLElement | null>(null);
  const stageHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setTurntableEnabled(false);
    }
  }, [reducedMotion]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (folioOpen) {
        setFolioOpen(false);
      } else if (activeHotspotId !== null) {
        setActiveHotspotId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [folioOpen, activeHotspotId]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const scrollToElement = useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;
      element.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [reducedMotion],
  );

  const handleSelectDish = useCallback((dishId: Dish3DId) => {
    setActiveDishId(dishId);
    setActiveHotspotId(null);
  }, []);

  const handleInspectDishIn3D = useCallback(
    (dishId: Dish3DId) => {
      setActiveDishId(dishId);
      setActiveHotspotId(null);
      const target =
        stageSectionRef.current ?? document.getElementById('la-tavola-3d');
      scrollToElement(target);
      window.setTimeout(() => {
        stageHeadingRef.current?.focus();
      }, reducedMotion ? 0 : 120);
    },
    [reducedMotion, scrollToElement],
  );

  const handleViewDishInMenu = useCallback(
    (dishId: Dish3DId) => {
      const menuItemId = DISHES_3D[dishId].menuItemId;
      const item = MENU_ITEM_BY_ID.get(menuItemId);
      if (!item) return;

      setMenuFilter((prev) => {
        if (matchesMenuFilter(item, prev)) {
          return prev;
        }
        return {
          course: item.course,
          tags: [],
          query: '',
        };
      });

      setHighlightedItemId(item.id);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedItemId(null);
      }, 2800);

      window.requestAnimationFrame(() => {
        const row =
          document.getElementById(`menu-item-${item.id}`) ??
          document.getElementById('la-carta');
        scrollToElement(row);
      });
    },
    [scrollToElement],
  );

  const handleAddDishFromStage = useCallback(
    (dishId: Dish3DId) => {
      const menuItemId = DISHES_3D[dishId].menuItemId;
      folio.addItem(menuItemId);
    },
    [folio],
  );

  const handleExploreStage = useCallback(() => {
    const target =
      stageSectionRef.current ?? document.getElementById('la-tavola-3d');
    scrollToElement(target);
  }, [scrollToElement]);

  const handleJumpToReserve = useCallback(() => {
    scrollToElement(document.getElementById('prenota'));
  }, [scrollToElement]);

  const handleSelectCourse = useCallback((course: MenuCourseId | 'all') => {
    setMenuFilter((prev) => ({ ...prev, course }));
  }, []);

  const handleToggleTag = useCallback((tag: MenuFilterTag) => {
    setMenuFilter((prev) => {
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists
          ? prev.tags.filter((t) => t !== tag)
          : [...prev.tags, tag],
      };
    });
  }, []);

  const handleQueryChange = useCallback((query: string) => {
    setMenuFilter((prev) => ({ ...prev, query }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setMenuFilter(DEFAULT_MENU_FILTER);
  }, []);

  const activeDishMenuItemId = DISHES_3D[activeDishId].menuItemId;
  const folioQuantityForActiveDish = folio.getItemQuantity(activeDishMenuItemId);

  return (
    <div className="page-shell">
      <HeaderNav
        folioItemCount={folio.summary.totalItemCount}
        onOpenFolio={() => setFolioOpen(true)}
      />

      <main id="main-content">
        <HeroSection
          onExploreStage={handleExploreStage}
          onInspectFeaturedDish={handleInspectDishIn3D}
          onJumpToReserve={handleJumpToReserve}
        />

        <TavolaStageSection
          activeDishId={activeDishId}
          onSelectDish={handleSelectDish}
          lightingPreset={lightingPreset}
          onChangeLighting={setLightingPreset}
          turntableEnabled={turntableEnabled}
          onToggleTurntable={() => setTurntableEnabled((prev) => !prev)}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
          reducedMotion={reducedMotion}
          onAddDishToFolio={handleAddDishFromStage}
          onViewDishInMenu={handleViewDishInMenu}
          stageSectionRef={stageSectionRef}
          stageHeadingRef={stageHeadingRef}
          folioQuantityForActiveDish={folioQuantityForActiveDish}
        />

        <LaCartaSection
          printEra={printEra}
          onSelectPrintEra={setPrintEra}
          filter={menuFilter}
          onSelectCourse={handleSelectCourse}
          onToggleTag={handleToggleTag}
          onQueryChange={handleQueryChange}
          onClearFilters={handleClearFilters}
          getItemQuantity={folio.getItemQuantity}
          highlightedItemId={highlightedItemId}
          onAddToFolio={folio.addItem}
          onInspectIn3D={handleInspectDishIn3D}
        />

        <ReservationSection
          draft={reservation.draft}
          errors={reservation.errors}
          confirmed={reservation.confirmed}
          statusNotice={reservation.statusNotice}
          storageAvailable={reservation.storageAvailable}
          onUpdateField={reservation.updateField}
          onSubmit={reservation.submitReservation}
          onConfirmCancel={reservation.cancelReservationConfirmed}
          onDismissNotice={reservation.dismissStatusNotice}
        />
      </main>

      <FooterSection />

      <TastingFolioDrawer
        isOpen={folioOpen}
        summary={folio.summary}
        storageAvailable={folio.storageAvailable}
        storageNotice={folio.storageNotice}
        undoSnapshot={folio.undoSnapshot}
        onClose={() => setFolioOpen(false)}
        onSetQuantity={folio.setQuantity}
        onRemoveItem={folio.removeItem}
        onConfirmClearAll={folio.clearAllConfirmed}
        onUndoClear={folio.undoClear}
        onDismissUndo={folio.dismissUndo}
        onProceedToReserve={handleJumpToReserve}
      />
    </div>
  );
}

export default App;
