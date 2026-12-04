import { Component } from 'react';
import PremiumCursor from './ui/PremiumCursor';
import LabApp from './LabApp';

class AppErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <main className="app-recovery" role="alert">
      <div><span>CHEMISTRY WORLD</span><h1>This view could not load.</h1>
        <p>Refresh the page to try opening the lab again. Your saved profile is not changed.</p>
        <button type="button" onClick={() => window.location.reload()}>Refresh page <b>↗</b></button>
      </div>
      <style>{`.app-recovery{position:fixed;inset:0;display:grid;place-items:center;padding:24px;color:#eaf7f8;background:radial-gradient(ellipse at 50% 38%,#12394a,#06121d 72%);font-family:Inter,"Segoe UI",sans-serif}.app-recovery>div{max-width:480px}.app-recovery span{color:#72e2d2;font-size:11px;font-weight:800;letter-spacing:.18em}.app-recovery h1{margin:16px 0 8px;font-size:clamp(30px,6vw,48px)}.app-recovery p{color:#b7cbd0;line-height:1.6}.app-recovery button{margin-top:15px;padding:13px 17px;border:0;border-radius:8px;color:#072421;background:#77e6d2;font-weight:800;cursor:pointer}`}</style>
    </main>;
  }
}

export default function Root() {
  return <AppErrorBoundary><><LabApp /><PremiumCursor /></></AppErrorBoundary>;
}
