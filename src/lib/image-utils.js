// Validate if the file is a valid image (JPG/PNG) and size limit (5MB)
export const validateImageFile = (file) => {
  if (!file) {
    return "No se seleccionó ninguna imagen";
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Formato inválido. Solo JPG, PNG o WebP";
  }

  // 5MB limit
  if (file.size > 5 * 1024 * 1024) {
    return "La imagen no puede superar los 5MB";
  }

  return null;
};

// Validate image dimensions (min 500x500)
export const validateImageSize = (image) => {
  if (image.width < 500 || image.height < 500) {
    return "La imagen debe tener un tamaño mínimo de 500x500 px";
  }
  return null;
};

// Crop image logic
export const getCroppedImage = async (imageSrc, crop) => {
  const image = new Image();
  image.src = imageSrc;

  await new Promise((resolve) => {
    image.onload = resolve;
  });

  const canvas = document.createElement("canvas");
  canvas.width = crop.width;
  canvas.height = crop.height;

  const ctx = canvas.getContext("2d");

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        // Reject if failed
        console.error("Canvas is empty");
        return;
      }
      resolve(
        new File([blob], "product.png", {
          type: "image/png",
        })
      );
    }, "image/png");
  });
};
