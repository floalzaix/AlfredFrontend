import { Component, computed, input } from "@angular/core";
import { SceneCell, SceneLayout } from "../scene.dto";

/**
 * Draws a scene as the lights will look: a strip (1D) or a grid (2D)
 * of colored squares. Presentational only; colors come from the API.
 */
@Component({
  selector: "app-scene-preview-component",
  styleUrl: "./scene-preview.component.css",
  templateUrl: "./scene-preview.component.html",
})
export class ScenePreviewComponent {
  readonly cells = input.required<SceneCell[]>();
  readonly layout = input<SceneLayout>("Line");
  readonly columns = input(1);

  // A strip shows every light on one row.
  readonly gridColumns = computed(() =>
    this.layout() === "Grid" ? Math.max(this.columns(), 1) : Math.max(this.cells().length, 1),
  );

  public label(cell: SceneCell): string {
    return cell.power === false
      ? `${cell.deviceName} : éteinte`
      : `${cell.deviceName} : ${cell.color}, luminosité ${cell.brightness ?? 0} %`;
  }
}
