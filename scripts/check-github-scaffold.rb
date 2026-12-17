# Contributor fixture checks only. Tailor itself needs no Ruby or hosting API.
require 'yaml'
require 'json'

root, target = ARGV
state = JSON.parse(File.read(File.join(root, '.tailor/state.json')))
required = Array(state.dig('repository', 'protection', 'requiredChecks'))
errors = []
found = false

def targets?(events, event, target)
  return false unless events.key?(event)
  filters = events[event] || {}
  return false if filters.key?('tags') && !filters.key?('branches')
  Array(filters.fetch('branches', [target])).include?(target) &&
    !Array(filters['branches-ignore']).include?(target)
end

def read_only?(permissions)
  permissions.is_a?(Hash) && permissions['contents'] == 'read' &&
    permissions.values.all? { |value| %w[read none].include?(value) }
end

Dir.glob(File.join(root, '.github/workflows/*.{yml,yaml}')).each do |file|
  name = File.basename(file)
  source = File.read(file)
  workflow = YAML.safe_load(source)
  events = workflow['on'] || workflow[true] # YAML 1.1 parses on as true
  events = Array(events).map { |event| [event, nil] }.to_h unless events.is_a?(Hash)
  jobs = workflow.fetch('jobs')
  if targets?(events, 'push', target) && targets?(events, 'pull_request', target)
    results = jobs.map { |id, job| job.fetch('name', id) }
    found ||= !required.include?('verify') || results.include?('verify')
  end

  # Read the scalar's own source line for optional annotation and exception text.
  lines = source.lines
  YAML.parse(source).each do |node|
    next unless node.mapping?
    node.children.each_slice(2) do |key, value|
      next unless key.scalar? && value.scalar?
      ref = value.value
      line = lines[value.start_line]
      next if line.match?(/\s+#\s*exception:\s*\S/)
      if %w[image container].include?(key.value) || (key.value == 'uses' && ref.start_with?('docker://'))
        errors << "#{name}: unpinned container image" unless ref.match?(/@sha256:[a-f0-9]{64}\z/)
      elsif key.value == 'uses' && !ref.start_with?('./')
        if !ref.match?(/@[a-f0-9]{40}\z/)
          errors << "#{name}: unpinned GitHub Action"
        elsif !line.match?(/#\s*v?\d/)
          warn "#{name}: pinned Action lacks a version comment"
        end
      end
    end
  end

  next unless events.key?('pull_request') || events.key?('pull_request_target') || targets?(events, 'push', target)
  errors << "#{name}: validation must be credential-free" if workflow['env'].to_s.match?(/secrets\b/i)
  jobs.each do |id, job|
    guard = job['if'].to_s.strip.sub(/\A\$\{\{\s*/, '').sub(/\s*\}\}\z/, '')
    next if guard.match?(/\Agithub\.event_name\s*==\s*'push'\s*&&\s*github\.ref_type\s*==\s*'tag'\z/)
    permissions = job.fetch('permissions', workflow['permissions'])
    errors << "#{name}: #{id} needs read-only permissions" unless read_only?(permissions)
    if job.key?('secrets') || job.to_s.match?(/\bsecrets\s*[.\[]/i)
      errors << "#{name}: #{id} must be credential-free"
    end
  end
end
field = state.dig('repository', 'baseBranch') ? 'baseBranch' : 'defaultBranch'
errors << "Missing push and PR validation result for #{field} '#{target}'" unless found
abort errors.join("\n") unless errors.empty?
