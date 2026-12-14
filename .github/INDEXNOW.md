# IndexNow for AlgoTradingLib

The existing Pages workflow builds a snapshot of canonical HTML pages from the generated sitemap. It compares page content, titles, descriptions, structured data and language links. Rotating asset timestamps and the shared footer do not trigger updates.

After a successful deployment from `main`, the `indexnow` job verifies the public key at the site root. The key is the 32-character hexadecimal filename without `.txt`. The file contains that same value. It is a public ownership check and is independent of Git credentials.

On the first deployment, or if GitHub has evicted the saved snapshot, the job records a baseline without submitting the entire site. Later deployments send new, changed and removed URLs to the [IndexNow endpoint](https://www.indexnow.org/documentation). The message contains at most 10,000 URLs per request.

The workflow summary shows the counts and HTTP responses. The job records each accepted batch and saves its progress in the Actions cache even if a later request fails. The next deployment retries the remaining changes. HTTP 200 and 202 acknowledge receipt. Neither guarantees indexing. A failed notification leaves the deployed website available.

## Local checks

Run the following from the repository root with the site dependencies installed. These commands do not contact IndexNow.

```sh
bundle exec ruby .github/test_indexnow.rb
bundle exec jekyll build
bundle exec ruby .github/indexnow.rb snapshot _site ../indexnow-local.json
```

Keep the generated JSON outside the published site and out of version control.
