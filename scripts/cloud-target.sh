# Shared, public identifiers only. Never infer the target from a local gcloud account.
read -r project number region service api < <(node -p 'const c=require("./production.json"); [c.project,c.number,c.region,c.service,c.api].join(" ")')
[[ $api == "https://$service-$number.$region.run.app" ]] || { echo "Địa chỉ Cloud Run không khớp cấu hình" >&2; exit 1; }
