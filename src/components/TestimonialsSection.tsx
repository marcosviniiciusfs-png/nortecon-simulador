import { useEffect, useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Play, X } from "lucide-react";

const TestimonialsSection = () => {
  const scrollToSimulator = () => {
    const element = document.getElementById("simulador");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Os quadros tocam uma prévia curta e leve; o vídeo completo só carrega ao abrir.
  const videos = [
    "3_1",
    "Design_sem_nome",
    "depoimento-1",
    "depoimento-2",
    "depoimento-3",
    "depoimento-4",
    "depoimento-5",
    "depoimento-6",
  ].map((name) => ({
    full: `/videos/${name}.mp4`,
    preview: `/videos/previa/${name}.mp4`,
  }));
  const [openVideoIndex, setOpenVideoIndex] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [loadingStates, setLoadingStates] = useState<boolean[]>(videos.map(() => true));
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const handleVideoLoaded = useCallback((index: number) => {
    setLoadingStates(prev => {
      const newStates = [...prev];
      newStates[index] = false;
      return newStates;
    });
  }, []);

  // Forçar autoplay quando os vídeos ficarem visíveis (especialmente para mobile)
  useEffect(() => {
    if (isVisible) {
      videoRefs.current.forEach((video) => {
        if (video) {
          video.muted = true;
          video.play().catch(() => {
            // Fallback silencioso se o autoplay falhar
          });
        }
      });
    }
  }, [isVisible]);

  // Intersection Observer para lazy loading da seção
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px" }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-secondary/20">
      <div className="container mx-auto px-4">
        {/* Título e CTA */}
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Simule agora gratuitamente e descubra o melhor plano para conquistar o seu sonho
          </h2>
          <p className="text-muted-foreground text-lg mb-6">
            As condições podem mudar a qualquer momento
          </p>
          <Button
            onClick={scrollToSimulator}
            size="lg"
            className="text-lg px-8 py-6 h-auto rounded-lg shadow-lg hover:shadow-xl"
          >
            Quero meu plano ideal →
          </Button>
        </div>

        {/* Grid de Vídeos: prévia sem som; clique abre o vídeo completo */}
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 mt-16 md:mx-auto md:px-0 md:pb-0 md:overflow-visible md:flex-wrap md:justify-center md:gap-6 max-w-5xl">
          {videos.map((video, index) => (
            <button
              key={video.full}
              type="button"
              onClick={() => setOpenVideoIndex(index)}
              aria-label="Assistir depoimento completo"
              className="group relative shrink-0 w-[75%] sm:w-[45%] md:w-[calc((100%-3rem)/3)] snap-center rounded-2xl overflow-hidden shadow-xl cursor-pointer transition-all duration-300 hover:scale-[1.01] hover:shadow-2xl text-left"
            >
              {isVisible ? (
                <>
                  <video
                    ref={(el) => { videoRefs.current[index] = el; }}
                    src={video.preview}
                    autoPlay
                    muted
                    loop
                    playsInline
                    // @ts-ignore - webkit-playsinline é necessário para iOS
                    webkit-playsinline="true"
                    preload="auto"
                    onCanPlay={() => handleVideoLoaded(index)}
                    onLoadedData={() => handleVideoLoaded(index)}
                    className="w-full h-[400px] md:h-[500px] object-cover"
                  />
                  {loadingStates[index] && (
                    <div className="absolute inset-0 bg-muted flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-[400px] md:h-[500px] bg-muted flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-3 font-semibold shadow-lg transition-transform group-hover:scale-105">
                <Play size={18} className="fill-current" />
                Assistir
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Vídeo completo com som */}
      <Dialog open={openVideoIndex !== null} onOpenChange={(open) => !open && setOpenVideoIndex(null)}>
        <DialogContent className="w-auto max-w-[95vw] border-0 bg-black p-0 sm:rounded-2xl overflow-hidden [&>button:last-child]:hidden">
          <DialogTitle className="sr-only">Depoimento</DialogTitle>
          {openVideoIndex !== null && (
            <video
              key={videos[openVideoIndex].full}
              src={videos[openVideoIndex].full}
              autoPlay
              controls
              playsInline
              className="block max-h-[90vh] max-w-[95vw] w-auto h-auto"
            />
          )}
          <DialogClose
            className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black/80 focus:outline-none"
            aria-label="Fechar vídeo"
          >
            <X size={22} />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default TestimonialsSection;
