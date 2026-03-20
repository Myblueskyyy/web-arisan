Remove-Item package.json -ErrorAction Ignore
npx --yes create-next-app@14 web-arisan --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
Get-ChildItem -Path web-arisan -Force | Move-Item -Destination . -Force
Remove-Item -Recurse -Force web-arisan
