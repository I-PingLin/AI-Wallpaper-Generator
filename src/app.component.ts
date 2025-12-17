
import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService, AspectRatio, ImageQuality } from './services/gemini.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule],
})
export class AppComponent {
  private readonly geminiService = inject(GeminiService);

  prompt = signal('A tranquil zen garden on a distant planet, cherry blossoms under a nebula sky');
  aspectRatio = signal<AspectRatio>('9:16');
  imageQuality = signal<ImageQuality>('HD');
  
  isLoading = signal(false);
  generatedImages = signal<string[]>([]);
  selectedImage = signal<string | null>(null);
  error = signal<string | null>(null);
  
  lastSuccessfulPrompt = signal<string>('');

  readonly aspectRatios: AspectRatio[] = ["9:16", "3:4", "1:1", "4:3", "16:9"];
  readonly imageQualities: ImageQuality[] = ["HD", "4K"];

  async generate() {
    if (!this.prompt().trim() || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.generatedImages.set([]);
    this.error.set(null);

    try {
      const currentPrompt = this.prompt();
      const images = await this.geminiService.generateWallpapers(
        currentPrompt,
        this.aspectRatio(),
        this.imageQuality()
      );
      this.generatedImages.set(images);
      this.lastSuccessfulPrompt.set(currentPrompt);
    } catch (e) {
      this.error.set((e as Error).message);
    } finally {
      this.isLoading.set(false);
    }
  }

  onPromptInput(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    this.prompt.set(target.value);
  }

  selectImage(image: string) {
    this.selectedImage.set(image);
  }

  closeFullscreen() {
    this.selectedImage.set(null);
  }

  downloadImage() {
    const image = this.selectedImage();
    if (!image) return;

    const a = document.createElement('a');
    a.href = image;
    a.download = `${this.lastSuccessfulPrompt().substring(0, 30).replace(/\s/g, '_')}.jpeg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  remixImage() {
    this.prompt.set(this.lastSuccessfulPrompt());
    this.closeFullscreen();
    // Optional: scroll to top to show the prompt has been updated
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
