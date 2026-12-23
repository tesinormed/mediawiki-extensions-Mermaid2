// load Mermaid and Panzoom
$.when(
	mw.loader.getScript( mw.config.get( 'wgMermaid2ScriptUrl' ) ),
	mw.loader.getScript( mw.config.get( 'wgMermaid2PanzoomScriptUrl' ) )
).then(
	// loading successful
	() => {
		// initialize Mermaid
		mermaid.initialize( {
			securityLevel: 'strict',
			startOnLoad: false, // done on wikipage.content hook
			theme: 'auto'
		} );

		mw.hook( 'wikipage.content' ).add( ( $content ) => {
			// render Mermaid diagrams
			mermaid.run( {
				nodes: $content.find( '.mermaid' ), // limit scope to $content
				postRenderCallback: ( id ) => { // after rendering
					const element = document.getElementById( id );
					const dataset = element.parentElement.dataset;

					// don't set up (disable) Panzoom if requested
					if ( dataset.panzoom === 'off' ) {
						return;
					}

					// set up Panzoom
					const panzoom = Panzoom( element, {
						canvas: true,
						minScale: 1,
						maxScale: 'panzoomMaxScale' in dataset ? Number(dataset.panzoomMaxScale) : 10,
					} );
					element.parentElement.addEventListener( 'wheel', panzoom.zoomWithWheel );
				}
			} ).then( () => { // after Panzoom setup
				// fire post-run hook
				mw.hook( 'ext.Mermaid2.postRun' ).fire( $content );
			} );
		} );
	},
	// loading failed
	( error ) => {
		mw.log.error( error.message );
	}
);
