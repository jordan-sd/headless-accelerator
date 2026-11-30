const path = require('path');
const webpack = require('webpack')
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const WorkboxPlugin = require('workbox-webpack-plugin');
const dotenv = require('dotenv');

const env = dotenv.config().parsed;
const envKeys = Object.keys(env).reduce((prev, next) => {
    prev[`process.env.${next}`] = JSON.stringify(env[next])
    return prev
}, {});

module.exports = {
    target: 'web',
    entry: './src/app.js',
    mode: 'development',
    output: {
        filename: 'js/theme-bundle.js',
        path: path.resolve(__dirname, 'public')
    },
    resolve: {
        fallback: {
            assert: require.resolve("assert/"),
            buffer: require.resolve("buffer/"),
            constants: require.resolve("constants-browserify"),
            crypto: require.resolve("crypto-browserify"),
            http: require.resolve("stream-http"),
            https: require.resolve("https-browserify"),
            os: require.resolve("os-browserify/browser"),
            path: require.resolve("path-browserify"),
            querystring: require.resolve("querystring-es3"),
            stream: require.resolve("stream-browserify"),
            url: require.resolve("url/"),
            util: require.resolve("util/"),
            vm: require.resolve("vm-browserify"),
            zlib: require.resolve("browserify-zlib")
        }
    },
    devServer: {
        static: {
            directory: path.join(__dirname, 'public')
        },
        compress: false,
        hot: true,
        port: 9000,
        client: {
            overlay: {
                runtimeErrors: (error) => {
                    // Suppress benign ResizeObserver warnings
                    if (error.message === 'ResizeObserver loop completed with undelivered notifications.') {
                        return false
                    }
                    return true
                }
            }
        }
    },
    stats: {
        warningsFilter: ["precached", "GenerateSW"],
    },
    module: {
        rules: [
            {
                test: /\.s[ac]ss$/i,
                use: [
                    // Extracts CSS to public/css/site.css, linked from <head>
                    // by renderDocument(). Not style-loader: the edge function
                    // server-renders content, so CSS injected from JavaScript
                    // would mean a flash of unstyled markup on every page.
                    MiniCssExtractPlugin.loader,
                    // Translates CSS into CommonJS
                    {
                        loader: "css-loader",
                        options: {
                            sourceMap: true,
                        },
                    },
                    // Compiles Sass to CSS
                    {
                        loader: "sass-loader",
                        options: {
                            // Prefer `dart-sass`
                            implementation: require("sass"),
                            api: "modern",
                            sourceMap: true,
                            sassOptions: {
                                style: 'expanded',
                                charset: false,
                                quietDeps: true // Suppress deprecation warnings from dependencies
                            },
                            warnRuleAsWarning: false
                        },
                    },
                ],
            },
            {
                test: /\.graphql?$/,
                loader: 'webpack-graphql-loader'
            },
        ],
    },
    plugins: [
        new MiniCssExtractPlugin({ filename: 'css/site.css' }),
        new webpack.DefinePlugin(envKeys),
        new WorkboxPlugin.GenerateSW({
            swDest: './service-worker.js',
            clientsClaim: true,
            skipWaiting: true,
            exclude: [/\.(?:png|jpg|jpeg)$/],
            runtimeCaching: [{
                urlPattern: /^https:\/\/fonts\.googleapis\.com/,
                handler: 'StaleWhileRevalidate',
                options: {
                    cacheName: 'google-fonts-stylesheets',
                }
            },
            {
                urlPattern: /^https:\/\/fonts\.gstatic\.com/,
                handler: 'StaleWhileRevalidate',
                options: {
                    cacheName: 'google-fonts-webfonts',
                    cacheableResponse: {
                        statuses: [0, 200]
                    },
                    expiration: {
                        maxAgeSeconds: 60 * 60 * 24 * 365,
                        maxEntries: 30
                    }
                }
            },
            {
                urlPattern: /\.(?:png|jpg|jpeg|svg)$/,
                handler: 'CacheFirst',
                options: {
                    cacheName: 'images',
                    expiration: {
                        maxEntries: 10,
                        maxAgeSeconds: 30 * 24 * 60 * 60
                    }
                }
            },
            {
                urlPattern: /\.(?:js|css)$/,
                handler: 'StaleWhileRevalidate',
                options: {
                    cacheName: 'static-resources',
                }
            }]
        })
    ]
}
