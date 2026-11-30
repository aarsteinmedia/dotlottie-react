import files from '@src/files'
import { useEffect, useState } from 'react'

import { ObjectFit, RendererType } from '@/enums'
import DotLottiePlayer from '@/full'

export default function App() {
  const [state, setState] = useState({
      aspectRatio: '1',
      asset: 'am.lottie',
      attributes: 'autoplay',
      renderer: RendererType.SVG,
      showControls: true
    }),
    isAnimateOnScroll = state.attributes === 'animateOnScroll'

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect, react-you-might-not-need-an-effect/no-initialize-state, @eslint-react/set-state-in-effect
    setState(prev => ({
      ...prev,
      asset: localStorage.getItem('asset') ?? prev.asset,
      attributes: localStorage.getItem('attributes') ?? prev.attributes,
      renderer: localStorage.getItem('renderer') as any ?? prev.renderer,
      showControls: Boolean(JSON.parse(localStorage.getItem('controls') ?? `${prev.showControls}`))
    }))
  }, [])

  return (
    <>
      <header>
        <div className="header-inner">
          <h1 style={{ margin: '0' }}>dotlottie-react</h1>
          <form id="preview">
            <label>
              Show controls:
              <input
                name="controls"
                type="checkbox"
                checked={state.showControls}
                onChange={({ target: { checked } }) => {
                  setState(prev => ({ ...prev, showControls: checked }))
                  localStorage.setItem('controls', JSON.stringify(checked))
                }}
              />
            </label>
            <label>
              Attributes:
              <br />
              <select
                name="attributes"
                value={state.attributes}
                onChange={({ target: { value } }) => {
                  setState(prev => ({ ...prev, attributes: value }))
                  localStorage.setItem('attributes', value)
                }}
              >
                <option value="animateOnScroll">Animate on scroll</option>
                <option value="autoplay">Autoplay</option>
                <option value="playOnClick">Play on click</option>
                <option value="playOnVisible">Play on visible</option>
                <option value="hover">Play on hover</option>
              </select>
            </label>
            <label>
              Choose renderer:
              <br />
              <select
                name="renderer"
                value={state.renderer}
                onChange={({ target: { value } }) => {
                  setState(prev => ({ ...prev, renderer: value as unknown as RendererType }))
                  localStorage.setItem('renderer', value)
                }}
              >
                <option value={RendererType.SVG}>SVG</option>
                <option value={RendererType.Canvas}>Canvas</option>
              </select>
            </label>
            <label>
              Select file:
              <br />
              <select
                // eslint-disable-next-line jsx-a11y-x/no-autofocus
                autoFocus
                name="path"
                value={state.asset}
                onChange={({ target: { value } }) => {
                  setState(prev => ({ ...prev, asset: value }))
                  localStorage.setItem('asset', value)
                }}
              >
                <option disabled value="/assets/am.lottie">Path to file</option>
                {files.map(file =>
                  <option key={file} value={file}>{file}</option>)}
              </select>
            </label>
          </form>
        </div>
      </header>
      <DotLottiePlayer
        objectFit={ObjectFit.Cover}
        autoplay
        renderer={state.renderer}
        loop
        className="background"
        src="/assets/menuAnimation.lottie"
      />
      <div style={{
        margin: '40px auto',
        maxWidth: '800px',
        width: '80%'
      }}
      >
        {isAnimateOnScroll
          && <DotLottiePlayer autoplay renderer={RendererType.Canvas} loop src="/assets/menuAnimation.lottie" />}
        <div
          id="container"
          style={{
            alignItems: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '1em',
            justifyContent: 'center',
          }}
        >
          <div className="lorem-ipsum" hidden={!isAnimateOnScroll}>
            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>
          </div>
          <DotLottiePlayer
            autoplay={state.attributes === 'autoplay'}
            animateOnScroll={isAnimateOnScroll}
            controls={state.showControls}
            subframe
            renderer={state.renderer}
            className="preview"
            src={`/assets/${state.asset}`}
            background="rgba(255,255,255,0.8)"
            // style={{ aspectRatio: state.aspectRatio }}
          />
          <div className="lorem-ipsum" hidden={!isAnimateOnScroll}>
            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <div style={{ marginBottom: '200vh' }}></div>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>

            <p>
              Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem
              placerat. In
              id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus
              fringilla lacus
              nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel
              class
              aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
