# Credits and third-party assets

## CampusCart V2

- Project concept and portfolio owner: Atharva M M.
- V2 visual direction: original academic / old-money-inspired cream, deep-green and muted-gold marketplace. The later Figma bike shopping and Dribbble cinematic inspiration apply to other CampusCart releases, not V2. No third-party template is represented as having been used here.
- Hero and catalogue images in `public/images/`: generated illustrative imagery created for CampusCart. These do not depict actual products on sale or imply endorsement by any named university.
- The images in `docs/screenshots/` are an actual V2 deployment screenshot and a detail crop of that same screenshot. The screenshot uses a sample account.
- Source implementation and documentation were created with AI-assisted development tooling.

## Software and starter

- [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vinext](https://github.com/cloudflare/vinext), [Next.js](https://nextjs.org/), [Vite](https://vite.dev/), [Cloudflare Workers / D1](https://developers.cloudflare.com/d1/), [Drizzle ORM](https://orm.drizzle.team/).
- [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/), [Lucide](https://lucide.dev/) and other dependencies listed in package.json/package-lock.json. Preserve the applicable upstream licenses. Vendored license files are included in `vendor/` and `scripts/vite/`.
- [FastAPI](https://fastapi.tiangolo.com/), [PyTorch](https://pytorch.org/), [Hugging Face Transformers](https://huggingface.co/docs/transformers/), [OpenCV](https://opencv.org/), [Pillow](https://python-pillow.org/) and packages in `ai_service/requirements.txt`.

## Optional model credits

- [dima806/ai_vs_real_image_detection](https://huggingface.co/dima806/ai_vs_real_image_detection).
- [dima806/deepfake_vs_real_image_detection](https://huggingface.co/dima806/deepfake_vs_real_image_detection).
- [Ollama](https://ollama.com/) and optional [Llama 3.1](https://ollama.com/library/llama3.1).

No model weights are bundled. The models are experimental; review upstream model cards, licenses, and usage terms before installing, redistributing or offering commercial access. CampusCart does not claim these models are original or validated for student identity.

## License caution

This documentation package preserves the original third-party notices and does not apply a new license to the user's project. Before setting a public GitHub repository's license, review which code/assets you own or may redistribute and choose appropriate terms. A public GitHub repository alone does not grant others a general license to reuse all contents.

## V2.1 ML research
- [scikit-learn](https://scikit-learn.org/), [NumPy](https://numpy.org/) and [Matplotlib](https://matplotlib.org/) power the new reproducible synthetic benchmark. Generated datasets and fitted model parameters are included; no observed student records or transaction data are included.
