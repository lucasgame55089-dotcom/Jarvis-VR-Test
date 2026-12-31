# Jarvis VR Test

Protótipo independente para validar um holograma 3D, sensores de orientação e rastreamento de mão em navegador móvel.

## Como testar
1. Ative GitHub Pages em **Settings → Pages → Deploy from a branch → main → /(root)**.
2. Abra o endereço HTTPS publicado no Chrome do Android.
3. Toque em **Ativar movimento** e permita o sensor, se solicitado.
4. Toque em **Iniciar câmera** e permita o acesso à câmera.
5. Use **Tela cheia** para ampliar a experiência.

## O que este protótipo faz
- Renderiza um holograma 3D com Three.js.
- Usa DeviceOrientation quando disponível para inclinar a visualização.
- Usa MediaPipe Hands carregado por CDN para detectar uma mão e reconhecer uma pinça simples.
- Desliga a câmera ao tocar no botão novamente ou sair da página.

## Limitações
Isto é um protótipo de visualização espacial, não um headset VR nem AR com SLAM. A orientação depende dos sensores e permissões do navegador. A mão é detectada pela câmera frontal; não há profundidade real, ancoragem persistente no ambiente ou rastreamento de seis graus de liberdade. A disponibilidade de APIs varia entre aparelhos e navegadores.

O projeto não controla o aparelho nem envia imagens da câmera para um servidor próprio. As bibliotecas são carregadas de CDNs externos; é necessária conexão com a internet para carregá-las.