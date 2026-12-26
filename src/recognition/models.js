// Vite serves public/ at the root. In dist, assets live beside handcha.js.
function assetUrl(path) {
  const relativePath = import.meta.env.DEV ? '/' + path : path
  return new URL(relativePath, import.meta.url).href
}

export async function loadModels() {
  const { FilesetResolver, GestureRecognizer, FaceLandmarker } =
    await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks(assetUrl('wasm'))
  const hands = await GestureRecognizer.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: assetUrl('gesture.task'),
    },
    runningMode: 'VIDEO',
  })
  try {
    const faces = await FaceLandmarker.createFromOptions(files, {
      baseOptions: {
        modelAssetPath: assetUrl('face_landmarker.task'),
      },
      runningMode: 'VIDEO',
      numFaces: 2,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: true,
    })
    return {
      hands,
      faces,
      close() {
        hands.close()
        faces.close()
      },
    }
  } catch (error) {
    hands.close()
    throw error
  }
}
