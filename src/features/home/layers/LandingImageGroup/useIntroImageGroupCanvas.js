import { useLayoutEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'

const defaultFrame = {
  base: {
    opacity: 1,
    scale: 1,
    translateXRatio: 0,
    translateYRatio: 0,
  },
  overlay: {
    opacity: 1,
    scale: 1,
    translateXRatio: 0,
    translateYRatio: 0,
  },
}

const vertexShaderSource = `
  attribute vec2 a_position;
  attribute vec2 a_uv;
  varying vec2 v_uv;

  void main() {
    v_uv = a_uv;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

const fragmentShaderSource = `
  precision mediump float;

  uniform sampler2D u_intro;
  uniform sampler2D u_work;
  uniform float u_intro_exit_progress;
  uniform float u_intensity;
  uniform float u_time;
  uniform float u_work_reveal_progress;
  uniform float u_work_exit_progress;
  varying vec2 v_uv;

  float random(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(random(i + vec2(0.0, 0.0)), random(i + vec2(1.0, 0.0)), u.x),
      mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = v_uv;
    float introProgress = clamp(u_intro_exit_progress, 0.0, 1.0);
    float workProgress = clamp(u_work_reveal_progress, 0.0, 1.0);
    float workExitProgress = clamp(u_work_exit_progress, 0.0, 1.0);
    float progress = max(introProgress, workProgress);

    if (introProgress <= 0.001 && workProgress <= 0.001) {
      gl_FragColor = texture2D(u_intro, uv);
      return;
    }

    if (introProgress >= 0.999 && workProgress <= 0.001) {
      gl_FragColor = vec4(0.0);
      return;
    }

    if (workProgress >= 0.999 && workExitProgress <= 0.001) {
      gl_FragColor = texture2D(u_work, uv);
      return;
    }

    float n1 = noise(uv * vec2(4.0, 7.0) + vec2(progress * 2.3, u_time * 0.04));
    float n2 = noise(uv * vec2(13.0, 9.0) + vec2(8.2, progress * 3.0));
    float wave = sin(uv.y * 24.0 + progress * 5.5 + n1 * 2.8);
    float strength = sin(progress * 3.14159265) * u_intensity;
    vec2 displacement = vec2(
      (n1 - 0.5) * 0.038 + wave * 0.006,
      (n2 - 0.5) * 0.02
    ) * strength;
    float introAlpha = 1.0 - smoothstep(
      0.0,
      1.0,
      introProgress + (n1 - 0.5) * 0.2 + wave * 0.024
    );
    float workAlpha = smoothstep(
      0.0,
      1.0,
      workProgress + (n2 - 0.5) * 0.16 - wave * 0.018
    );

    vec4 introColor = texture2D(u_intro, uv + displacement * (0.9 + introProgress));
    vec4 workColor = texture2D(u_work, uv - displacement * (1.35 - workProgress));

    introColor *= introAlpha;
    float workExitAlpha = 1.0 - smoothstep(0.0, 1.0, workExitProgress + (n1 - 0.5) * 0.2 + wave * 0.024);
    workColor *= workAlpha * workExitAlpha;

    gl_FragColor = introColor + workColor;
  }
`

function getFrame(frame = defaultFrame) {
  return {
    base: { ...defaultFrame.base, ...frame.base },
    overlay: { ...defaultFrame.overlay, ...frame.overlay },
  }
}

function loadCanvasImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      resolve(null)
      return
    }

    const image = new Image()
    image.decoding = 'async'
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function styleToDrawFrame(style) {
  if (!style) {
    return null
  }

  return {
    height: parseFloat(style.height),
    left: parseFloat(style.left),
    top: parseFloat(style.top),
    width: parseFloat(style.width),
  }
}

function drawContainImage(ctx, image, rect, transform) {
  if (!image) {
    return
  }

  const imageRatio = image.naturalWidth / image.naturalHeight
  const rectRatio = rect.width / rect.height
  const width = rectRatio > imageRatio ? rect.height * imageRatio : rect.width
  const height = rectRatio > imageRatio ? rect.height : rect.width / imageRatio
  const x = rect.x + (rect.width - width) / 2
  const y = rect.y + (rect.height - height) / 2
  const centerX = rect.x + rect.width / 2
  const centerY = rect.y + rect.height / 2

  ctx.save()
  ctx.globalAlpha = transform.opacity
  ctx.translate(
    centerX + rect.width * transform.translateXRatio,
    centerY + rect.height * transform.translateYRatio,
  )
  ctx.scale(transform.scale, transform.scale)
  ctx.drawImage(image, x - centerX, y - centerY, width, height)
  ctx.restore()
}

function drawImageSet(ctx, images, contentRect, frame) {
  drawContainImage(ctx, images.base, contentRect, frame.base)
  drawContainImage(ctx, images.overlay, contentRect, frame.overlay)
}

function getCenteredFrame(frame, rect) {
  return {
    ...frame,
    x: (rect.width - frame.width) / 2,
    y: (rect.height - frame.height) / 2,
  }
}

function resizeBuffer(buffer, width, height) {
  if (buffer.width !== width || buffer.height !== height) {
    buffer.width = width
    buffer.height = height
  }
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader)
    gl.deleteShader(shader)
    throw new Error(error)
  }

  return shader
}

function createProgram(gl) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource)
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource)
  const program = gl.createProgram()

  gl.attachShader(program, vertexShader)
  gl.attachShader(program, fragmentShader)
  gl.linkProgram(program)
  gl.deleteShader(vertexShader)
  gl.deleteShader(fragmentShader)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(error)
  }

  return program
}

function createTexture(gl) {
  const texture = gl.createTexture()

  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

  return texture
}

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  })

  if (!gl) {
    return null
  }

  const program = createProgram(gl)
  const positionBuffer = gl.createBuffer()
  const uvBuffer = gl.createBuffer()
  const introTexture = createTexture(gl)
  const workTexture = createTexture(gl)
  const locations = {
    introExitProgress: gl.getUniformLocation(program, 'u_intro_exit_progress'),
    position: gl.getAttribLocation(program, 'a_position'),
    intensity: gl.getUniformLocation(program, 'u_intensity'),
    intro: gl.getUniformLocation(program, 'u_intro'),
    time: gl.getUniformLocation(program, 'u_time'),
    uv: gl.getAttribLocation(program, 'a_uv'),
    work: gl.getUniformLocation(program, 'u_work'),
    workRevealProgress: gl.getUniformLocation(program, 'u_work_reveal_progress'),
    workExitProgress: gl.getUniformLocation(program, 'u_work_exit_progress'),
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  )
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW,
  )

  return {
    destroy() {
      gl.deleteBuffer(positionBuffer)
      gl.deleteBuffer(uvBuffer)
      gl.deleteTexture(introTexture)
      gl.deleteTexture(workTexture)
      gl.deleteProgram(program)
    },
    render(introBuffer, workBuffer, introExitProgress, workRevealProgress, workExitProgress, time) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer)
      gl.enableVertexAttribArray(locations.position)
      gl.vertexAttribPointer(locations.position, 2, gl.FLOAT, false, 0, 0)

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer)
      gl.enableVertexAttribArray(locations.uv)
      gl.vertexAttribPointer(locations.uv, 2, gl.FLOAT, false, 0, 0)

      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, introTexture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, introBuffer)
      gl.uniform1i(locations.intro, 0)

      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, workTexture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, workBuffer)
      gl.uniform1i(locations.work, 1)

      gl.uniform1f(locations.introExitProgress, introExitProgress)
      gl.uniform1f(locations.intensity, 0.48)
      gl.uniform1f(locations.time, time)
      gl.uniform1f(locations.workRevealProgress, workRevealProgress)
      gl.uniform1f(locations.workExitProgress, workExitProgress)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
  }
}

export function useIntroImageGroupCanvas(
  canvasRef,
  visualSets,
  setupKey = null,
  drawFrameStyle = null,
) {
  const drawFrameRef = useRef(styleToDrawFrame(drawFrameStyle))
  const visualStateRef = useRef({
    introExitProgress: 0,
    workRevealProgress: 0,
    workExitProgress: 0,
  })
  const loadedVisualsRef = useRef(null)
  const drawRef = useRef(() => {})
  const rendererRef = useRef(null)
  const bufferRef = useRef({
    intro: document.createElement('canvas'),
    work: document.createElement('canvas'),
  })

  useLayoutEffect(() => {
    drawFrameRef.current = styleToDrawFrame(drawFrameStyle)
    drawRef.current()
  }, [drawFrameStyle])

  useLayoutEffect(() => {
    const canvas = canvasRef.current

    if (!canvas) {
      return undefined
    }

    let isActive = true
    let animationFrame = 0
    const renderer = createRenderer(canvas)

    rendererRef.current = renderer

    const draw = () => {
      const loadedVisuals = loadedVisualsRef.current

      if (!isActive || !loadedVisuals || !rendererRef.current) {
        return
      }

      const rect = canvas.getBoundingClientRect()
      const drawFrame = drawFrameRef.current
      const dpr = window.devicePixelRatio || 1
      const width = Math.max(1, Math.round(rect.width * dpr))
      const height = Math.max(1, Math.round(rect.height * dpr))

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }

      const anchorFrame = {
        x: drawFrame?.left ?? 0,
        y: drawFrame?.top ?? 0,
        width: drawFrame?.width ?? rect.width,
        height: drawFrame?.height ?? rect.height,
      }
      const centeredFrame = getCenteredFrame(anchorFrame, rect)
      const padding = anchorFrame.width * 0.04
      const introContentRect = {
        x: anchorFrame.x + padding,
        y: anchorFrame.y + padding,
        width: anchorFrame.width - padding * 2,
        height: anchorFrame.height - padding * 2,
      }
      const workContentRect = {
        x: centeredFrame.x + padding,
        y: centeredFrame.y + padding,
        width: centeredFrame.width - padding * 2,
        height: centeredFrame.height - padding * 2,
      }
      const buffers = bufferRef.current
      const visualState = visualStateRef.current

      resizeBuffer(buffers.intro, width, height)
      resizeBuffer(buffers.work, width, height)

      const introCtx = buffers.intro.getContext('2d')
      const workCtx = buffers.work.getContext('2d')

      introCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      workCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      introCtx.clearRect(0, 0, rect.width, rect.height)
      workCtx.clearRect(0, 0, rect.width, rect.height)
      drawImageSet(
        introCtx,
        loadedVisuals.intro.images,
        introContentRect,
        loadedVisuals.intro.frame,
      )
      drawImageSet(workCtx, loadedVisuals.work.images, workContentRect, loadedVisuals.work.frame)

      rendererRef.current.render(
        buffers.intro,
        buffers.work,
        visualState.introExitProgress,
        visualState.workRevealProgress,
        visualState.workExitProgress,
        window.performance.now() / 1000,
      )
    }

    const scheduleDraw = () => {
      cancelAnimationFrame(animationFrame)
      animationFrame = requestAnimationFrame(draw)
    }

    drawRef.current = scheduleDraw

    const resizeObserver = new ResizeObserver(scheduleDraw)
    resizeObserver.observe(canvas)

    Promise.all(
      Object.entries(visualSets).map(async ([id, visual]) => {
        const [base, overlay] = await Promise.all([
          loadCanvasImage(visual.layers.base),
          loadCanvasImage(visual.layers.overlay),
        ])

        return [
          id,
          {
            frame: getFrame(visual.frame),
            images: { base, overlay },
          },
        ]
      }),
    )
      .then((loadedEntries) => {
        loadedVisualsRef.current = Object.fromEntries(loadedEntries)
        scheduleDraw()
        requestAnimationFrame(() => {
          requestAnimationFrame(scheduleDraw)
        })
      })
      .catch(() => {
        loadedVisualsRef.current = null
      })

    return () => {
      isActive = false
      cancelAnimationFrame(animationFrame)
      resizeObserver.disconnect()
      rendererRef.current?.destroy()
      rendererRef.current = null
      drawRef.current = () => {}
    }
  }, [canvasRef, visualSets, setupKey])

  return {
    redraw: () => drawRef.current(),
    setTransitionState: ({ introExitProgress = 0, workRevealProgress = 0, workExitProgress = 0 } = {}) => {
      visualStateRef.current = {
        introExitProgress: gsap.utils.clamp(0, 1, introExitProgress),
        workRevealProgress: gsap.utils.clamp(0, 1, workRevealProgress),
        workExitProgress: gsap.utils.clamp(0, 1, workExitProgress),
      }
      drawRef.current()
    },
    setTransitionProgress: (progress) => {
      visualStateRef.current = {
        introExitProgress: gsap.utils.clamp(0, 1, progress),
        workRevealProgress: gsap.utils.clamp(0, 1, progress),
      }
      drawRef.current()
    },
  }
}
