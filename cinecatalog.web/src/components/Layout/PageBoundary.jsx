import { Component } from 'react';
import ErrorPage from '../../pages/NotFound/NotFound';

// Um erro de renderização não deve derrubar o menu e o rodapé.
export default class PageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <ErrorPage status={500}/> : this.props.children;
  }
}
