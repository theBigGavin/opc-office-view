## Development

No build step. Edit `index.js`, reload DSH, the plugin takes effect.

```
git clone git@github.com:theBigGavin/opc-office-view.git
dsh plugin --profile web add github:theBigGavin/opc-office-view
```

### Configuration

The panel address bar persists the board URL in `localStorage` under `opc-office-view.url`. Open the panel and paste a new address to point it at another board.
