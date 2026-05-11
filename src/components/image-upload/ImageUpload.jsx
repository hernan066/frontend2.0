import { useRef, useState } from "react";
import ImageKit from "imagekit-javascript";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";

import ImageCropDialog from "./ImageCropDialog";
import {
  validateImageFile,
  validateImageSize,
  getCroppedImage,
} from "@/lib/image-utils";

// 🔴 NO authenticationEndpoint
const imagekit = new ImageKit({
  publicKey: import.meta.env.VITE_APP_IMAGEKIT_PUBLIC_KEY,
  urlEndpoint: import.meta.env.VITE_APP_IMAGEKIT_URL_ENDPOINT,
});

export default function ImageUpload({ setUrlImage }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [rawImage, setRawImage] = useState(null);
  const [openCrop, setOpenCrop] = useState(false);

  const handleSelectFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateImageFile(file);
    if (error) {
      Swal.fire({
        icon: "warning",
        title: "Imagen inválida",
        text: error,
        background: "#18181b",
        color: "#fff",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.src = reader.result;

      img.onload = () => {
        const sizeError = validateImageSize(img);
        if (sizeError) {
          Swal.fire({
            icon: "warning",
            title: "Imagen demasiado pequeña",
            text: sizeError,
            background: "#18181b",
            color: "#fff",
          });
          return;
        }

        setRawImage(reader.result);
        setOpenCrop(true);
      };
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleCropConfirm = async (croppedAreaPixels) => {
    try {
      setLoading(true);
      setOpenCrop(false);

      // 1️⃣ Crop
      const croppedFile = await getCroppedImage(rawImage, croppedAreaPixels);

      // 2️⃣ Obtener auth MANUALMENTE
      const auth = await fetch(
        `${import.meta.env.VITE_APP_API_URL}/imageKit`
      ).then((r) => r.json());

      if (!auth?.token || !auth?.signature || !auth?.expire) {
        throw new Error("Invalid ImageKit auth response");
      }

      // 3️⃣ Upload con credenciales explícitas
      const res = await imagekit.upload({
        file: croppedFile,
        fileName: `product_${Date.now()}.png`,
        folder: "/products",
        token: auth.token,
        signature: auth.signature,
        expire: auth.expire,
      });

      setUrlImage(res.url);

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Imagen subida",
        text: "La imagen se procesó correctamente",
        showConfirmButton: false,
        timer: 3000,
        background: "#18181b",
        color: "#fff",
      });
    } catch (error) {
      console.error("ImageKit upload error:", error);

      Swal.fire({
        icon: "error",
        title: "Error al subir",
        text: "Ocurrió un problema al procesar la imagen",
        background: "#18181b",
        color: "#fff",
      });
    } finally {
      setLoading(false);
      setRawImage(null);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        hidden
        onChange={handleSelectFile}
      />

      <Button
        type="button"
        variant="outline"
        className="w-full border-blue-500/50 text-blue-400 hover:bg-blue-500/10 hover:text-blue-300"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Subiendo...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Subir Imagen
          </>
        )}
      </Button>

      <ImageCropDialog
        open={openCrop}
        imageSrc={rawImage}
        onCancel={() => setOpenCrop(false)}
        onConfirm={handleCropConfirm}
      />
    </>
  );
}
